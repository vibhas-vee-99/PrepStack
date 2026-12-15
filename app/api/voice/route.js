import { auth } from "@clerk/nextjs/server";
import { reserveAI } from "@/lib/rate-limit.mjs";
import Groq from "groq-sdk";

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return new Response(null, { status: 401 });
  try {
    const file = (await request.formData()).get("audio");
    if (!(file instanceof File) || !file.type.startsWith("audio/") || !file.size || file.size > 4000000) {
      return Response.json({ error: "Record a shorter answer and try again." }, { status: 400 });
    }
    const blocked = await reserveAI(userId, "audio");
    if (blocked) {
      return Response.json(blocked, {
        status: blocked.status, headers: { "Retry-After": String(blocked.retryAfter) },
      });
    }
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY, timeout: 30000, maxRetries: 0 });
    const result = await groq.audio.transcriptions.create({
      file, model: "whisper-large-v3-turbo", language: "en", temperature: 0,
    });
    return Response.json({ text: result.text.trim() });
  } catch (error) {
    return Response.json({ error: error.status === 429 ? "Transcription limit reached. Type your answer or try again later." : "Couldn’t transcribe. Record again or type your answer." }, { status: 503 });
  }
}
