import { Redis } from "@upstash/redis";

const minute = 60_000;
const day = 24 * 60 * minute;

// Per Clerk user, per rolling minute and 24 hours. Both quiz modes share one allowance.
const features = {
  resume: [2, 5],
  cover: [2, 3],
  quiz: [1, 3],
  job: [2, 3],
  insights: [2, 3],
  tip: [2, 3],
  start: [1, 2],
  question: [5, 30],
  feedback: [2, 4],
  audio: [5, 30],
};

function limitsFor(userId, feature, cost) {
  const model = feature === "audio" ? "whisper" : feature === "custom" ? "llama" : "gpt";
  const priority = feature === "feedback" || feature === "question";
  const rpm = Number(process.env[`GROQ_${model.toUpperCase()}_RPM`] ?? (model === "llama" ? 15 : 10));
  const rpd = Number(process.env[`GROQ_${model.toUpperCase()}_RPD`] ?? 100);
  if (![cost, rpm, rpd].every(n => Number.isSafeInteger(n) && n > 0)) throw Error("Invalid AI limits");

  // Leave room for follow-ups and feedback, including when scheduled refreshes run.
  const reserve = model === "gpt" && !priority;
  const limits = [{
    key: `provider:${model}`, cost,
    caps: [reserve && rpm > 1 ? rpm - 1 : rpm, reserve && rpd > 5 ? rpd - 5 : rpd],
  }];
  if (feature !== "scheduled") {
    if (!userId) throw Error("Missing authenticated user");
    const add = name => limits.push({ key: `user:${userId}:${name}`, cost: 1, caps: features[name] });
    add(feature === "custom" ? "quiz" : feature);
    if (feature === "start") add("question");
  }
  return limits;
}

// Compare and set all keys together. A racing request must recheck every budget.
// Store only timestamps and request counts, never prompts or recordings.
const commit = `
  for i, key in ipairs(KEYS) do
    if (redis.call("GET", key) or "") ~= ARGV[i] then return 0 end
  end
  for i, key in ipairs(KEYS) do
    redis.call("SET", key, ARGV[#KEYS + i], "PX", 86400000)
  end
  return 1
`;

function redisStore(client) {
  return {
    read: keys => client.mget(...keys),
    save: (keys, before, after) => client.eval(commit, keys, [...before, ...after]),
  };
}

// Single-process development only. Sharing this across route bundles keeps local
// preview budgets consistent. Never switch to memory after a Redis outage.
export function memoryStore() {
  const entries = new Map();
  return {
    read: keys => keys.map(key => entries.get(key)),
    save(keys, before, after) {
      if (keys.some((key, i) => (entries.get(key) ?? "") !== before[i])) return false;
      keys.forEach((key, i) => entries.set(key, after[i]));
      return true;
    },
  };
}

let store;
function getStore() {
  if (store) return store;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    store = redisStore(new Redis({
      url, token, automaticDeserialization: false, retry: false,
      signal: () => AbortSignal.timeout(3000),
    }));
    return store;
  }
  if (!url && !token && !process.env.VERCEL &&
      (process.env.NODE_ENV === "development" || process.env.SENSAI_LOCAL_LIMITS === "1")) {
    return globalThis.sensaiLocalLimits ??= memoryStore();
  }
  throw Error("Redis credentials missing");
}

function denied(status, error, retryAfter = 0) {
  return { rateLimited: true, status, error, retryAfter };
}

// A successful reservation returns null. Failed provider calls still cost a request.
export async function reserveAI(userId, feature, cost = 1, storage, clock = Date.now) {
  try {
    const limits = limitsFor(userId, feature, cost);
    if (limits.some(l => l.caps.some(cap => cap < l.cost))) {
      return denied(429, "This quiz exceeds the AI request budget. Choose fewer questions.");
    }
    const counters = storage ?? getStore();
    const keys = limits.map(l => `sensai:{ai}:v1:${l.key}`);
    for (let attempt = 0; attempt < 6; attempt++) {
      const before = (await counters.read(keys)).map(value => value ?? "");
      const now = clock();
      let wait = 0;
      const after = limits.map(({ caps, cost }, index) => {
        const events = before[index] ? JSON.parse(before[index]) : [];
        const active = events.filter(([time]) => time > now - day);
        // Walk newest first until the requested weight no longer fits.
        for (const [i, duration] of [minute, day].entries()) {
          let used = cost;
          for (let j = active.length - 1; j >= 0; j--) {
            const [time, weight] = active[j];
            if (time <= now - duration) break;
            used += weight;
            if (used > caps[i]) {
              wait = Math.max(wait, time + duration - now);
              break;
            }
          }
        }
        active.push([now, cost]);
        return JSON.stringify(active);
      });
      if (wait) {
        const seconds = Math.ceil(wait / 1000);
        const delay = seconds < 60 ? `${seconds}s` : `${Math.ceil(seconds / 60)} min`;
        return denied(429, `AI usage limit reached. Try again in ${delay}.`, seconds);
      }
      if (Number(await counters.save(keys, before, after)) === 1) return null;
    }
  } catch (error) {
    console.error("AI quota check failed", error.name);
  }
  return denied(503, "AI service temporarily unavailable. Please retry shortly.", 10);
}
