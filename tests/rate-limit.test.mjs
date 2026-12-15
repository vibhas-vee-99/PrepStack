import test from "node:test";
import assert from "node:assert/strict";
import { memoryStore, reserveAI } from "../lib/rate-limit.mjs";

function fixture() {
  const store = memoryStore();
  let now = 0;
  return {
    run: (user, feature, cost) => reserveAI(user, feature, cost, store, () => now),
    advance: ms => { now += ms; },
  };
}

test("rolling user limits, retry delay, daily expiration and independent users", async () => {
  const { run, advance } = fixture();
  assert.equal(await run("a", "cover"), null);
  advance(500);
  assert.equal(await run("a", "cover"), null);
  advance(2000);
  assert.equal((await run("a", "cover")).retryAfter, 58);
  assert.equal(await run("b", "cover"), null);
  advance(57500);
  assert.equal(await run("a", "cover"), null);
  assert.equal((await run("a", "cover")).retryAfter, 86340);
  advance(86340000);
  assert.equal(await run("a", "cover"), null);
});

test("weighted batches, rejected reservations and feedback headroom", async () => {
  const { run } = fixture();
  assert.equal(await run("a", "quiz", 8), null);
  assert.equal((await run("b", "quiz", 2)).status, 429);
  assert.equal(await run("b", "quiz", 1), null);
  assert.equal((await run(null, "scheduled")).status, 429);
  assert.equal(await run("a", "feedback"), null);
  assert.equal((await run("c", "question")).status, 429);
  assert.equal(await run("a", "audio"), null);
  assert.equal((await run("a", "custom", 4)).status, 429);
  assert.equal(await run("c", "custom", 15), null);
});

test("one start consumes one question, follow-ups do not consume starts", async () => {
  const { run, advance } = fixture();
  assert.equal(await run("a", "start"), null);
  for (let i = 0; i < 4; i++) assert.equal(await run("a", "question"), null);
  assert.equal((await run("a", "question")).retryAfter, 60);
  advance(60000);
  assert.equal(await run("a", "start"), null);
  advance(60000);
  assert.equal((await run("a", "start")).retryAfter, 86280);
});

test("concurrent requests cannot spend the same slot twice", async () => {
  const { run } = fixture();
  const results = await Promise.all(Array.from({ length: 12 }, () => run("a", "resume")));
  assert.equal(results.filter(r => !r).length, 2);
  assert.equal(results.filter(r => r?.status === 429).length, 10);
});

test("provider daily quota is shared across features", async () => {
  const { run, advance } = fixture();
  for (let i = 0; i < 12; i++) {
    assert.equal(await run(String(i), "quiz", i === 11 ? 7 : 8), null);
    advance(60000);
  }
  assert.equal((await run("new", "job")).status, 429);
  assert.equal(await run("new", "question"), null);
});

test("storage failure blocks generation", async () => {
  const broken = { read: async () => { throw Error("offline"); } };
  assert.equal((await reserveAI("a", "resume", 1, broken)).status, 503);
});
