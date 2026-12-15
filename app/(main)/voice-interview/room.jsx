"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import QuotaNotice from "@/components/quota-notice";
import Waveform from "./waveform";
import { Clock3, Mic, PhoneOff, RotateCcw, Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { interviewTurn } from "@/actions/voice";
import { readQuestion, recordAnswer } from "./audio";

export default function Room({ settings, onComplete }) {
  const [turns, setTurns] = useState([]);
  const [question, setQuestion] = useState("");
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("Preparing");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(Number(settings.minutes) * 60);
  const current = useRef(null);
  const deadline = useRef(0);
  const stopRecording = useRef(null);
  const [level, setLevel] = useState(null);
  const [retryAudio, setRetryAudio] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [take, setTake] = useState(0);
  const [reviewing, setReviewing] = useState(false);

  function begin() {
    current.current?.abort();
    current.current = new AbortController();
    setError("");
    return current.current.signal;
  }

  function pause(message = "") {
    current.current?.abort();
    setStatus("Paused");
    setError(message);
  }

  // Playback and capture may finish many renders after the question arrived.
  async function listen(append = false, turn = { question, turns }) {
    const signal = begin();
    setStatus("Opening microphone");
    setLevel(null);
    setCountdown(null);
    setRetryAudio(null);
    setReviewing(false);
    const prefix = append ? draft.trim() : "";
    try {
      const recording = await recordAnswer(signal, stop => {
        stopRecording.current = stop;
        setTake(value => value + 1);
        setStatus("Listening");
      }, setLevel, setCountdown);
      if (!signal.aborted) transcribe({ ...recording, prefix, turn });
    } catch (err) {
      if (signal.aborted) return;
      const messages = {
        NotAllowedError: "Allow microphone access in your browser and device settings, then press Record.",
        NotFoundError: "No microphone found. Connect a microphone or type your answer.",
        NotReadableError: "Microphone unavailable. Close other apps using it and try again.",
        NotSupportedError: "Recording is unavailable here. Use a supported browser over HTTPS or type your answer.",
        NoDataError: "No speech detected. Check your microphone input and try again.",
      };
      pause(messages[err.name] || "Recording failed. Try again or type your answer.");
    }
  }

  async function transcribe(recording) {
    const { file, automatic, prefix } = recording;
    const signal = begin();
    setRetryAudio(recording);
    try {
      setStatus("Transcribing");
      const body = new FormData();
      body.set("audio", file);
      const response = await fetch("/api/voice", { method: "POST", body, signal });
      if (signal.aborted) return;
      if (response.status === 401) return pause("Sign in again to continue.");
      const result = await response.json().catch(() => ({}));
      if (signal.aborted) return;
      if (response.status === 400) setRetryAudio(null);
      if (result?.rateLimited) return pause(<QuotaNotice result={result} />);
      if (!response.ok) return pause(result?.error || "Transcription unavailable. Record again or type your answer.");
      setRetryAudio(null);
      if (typeof result?.text !== "string" || !result.text.trim()) {
        return pause(result?.error || "No words detected. Try again.");
      }
      const answer = [prefix, result.text.trim()].filter(Boolean).join(" ");
      if (automatic || prefix || answer.length > 4000) {
        setDraft(answer);
        setReviewing(true);
        if (answer.length <= 4000) return pause();
        return pause("Shorten this answer to 4,000 characters before sending.");
      }
      submit(answer, recording.turn);
    } catch {
      if (!signal.aborted) pause("Could not reach transcription. Retry or type your answer.");
    }
  }

  async function speak(text, history = turns) {
    const signal = begin();
    setStatus("Speaking");
    try {
      await readQuestion(text, signal);
      if (!signal.aborted) listen(false, { question: text, turns: history });
    } catch {
      if (!signal.aborted) pause("Voice playback unavailable. Read the question and record or type your answer.");
    }
  }

  async function request(history, finish = false) {
    if (!finish && Date.now() >= deadline.current) return;
    const signal = begin();
    if (finish) setQuestion("");
    setStatus(finish ? "Preparing feedback" : "Preparing");
    try {
      // Keep the full conversation on screen and send only the context Groq uses.
      const context = finish && history.length > 10
        ? [...history.slice(0, 3), ...history.slice(-7)]
        : history.slice(-10);
      const result = await interviewTurn({ ...settings, turns: context, finish });
      if (signal.aborted) return;
      if (result.rateLimited) {
        setError(<QuotaNotice result={result} />);
        setStatus(finish ? "Feedback unavailable" : "Question unavailable");
        return;
      }
      if (result.error) throw new Error(result.error);
      if (finish) return onComplete(result);
      if (Date.now() >= deadline.current) return;
      setQuestion(result.question);
      speak(result.question, history);
    } catch (err) {
      if (!signal.aborted) {
        setError(err.message);
        setStatus(finish ? "Feedback unavailable" : "Question unavailable");
      }
    }
  }

  function submit(answer, turn = { question, turns }) {
    if (!answer.trim() || Date.now() >= deadline.current) return;
    const history = [...turn.turns, { question: turn.question, answer: answer.trim() }];
    setRetryAudio(null);
    setTake(0);
    setReviewing(false);
    setTurns(history);
    setDraft("");
    setQuestion("");
    request(history);
  }

  function finish() {
    current.current?.abort();
    if (!turns.length) return onComplete(null);
    request(turns, true);
  }

  const start = useEffectEvent(() => request([]));
  const expire = useEffectEvent(() => {
    if (status !== "Preparing feedback" && status !== "Feedback unavailable") finish();
  });
  useEffect(() => {
    const duration = Number(settings.minutes) * 60000;
    deadline.current = Date.now() + duration;
    const kickoff = setTimeout(() => start(), 0);
    const timer = setInterval(() => {
      setSeconds(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
    }, 1000);
    const timeout = setTimeout(() => {
      clearInterval(timer);
      setSeconds(0);
      expire();
    }, duration);
    return () => {
      clearTimeout(kickoff);
      clearTimeout(timeout);
      clearInterval(timer);
      current.current?.abort();
    };
  }, [settings.minutes]);

  const paused = status === "Paused";
  const micStatus = level === null ? "Mic on · Use Send answer when finished" :
    countdown ? "Recording stops in " + countdown + "s · Keep talking to continue" : "Listening to you";
  return (
    <section className="space-y-5">
      <div className="overflow-hidden surface-elevated voice-room text-center text-foreground">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 className="truncate text-lg font-semibold">{settings.role}</h2>
          <div className="flex items-center gap-4 text-sm">
            <span>{question && !status.includes("feedback") ? "Question " + (turns.length + 1) : turns.length + " answered"}</span>
            <span className={`flex items-center gap-2 surface-inset px-3 py-2 font-mono ${seconds <= 60 ? "text-destructive" : "text-primary"}`}>
              <Clock3 size={16} /> {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2,"0")}
            </span>
          </div>
        </div>
        <div className="h-1 bg-white/10">
          <div className="h-full bg-primary transition-all" style={{ width: (seconds / (Number(settings.minutes) * 60)) * 100 + "%" }} />
        </div>
        <div className="voice-stage p-5 sm:p-9">
          <div className="mx-auto mb-5 h-24 max-w-md">
            <Waveform active={status === "Speaking"} level={status === "Listening" ? level ?? 0 : 0} />
          </div>
          <p className="text-sm font-semibold text-primary" role="status">
            {status === "Speaking" ? "AI interviewer speaking" : status === "Listening" ? micStatus : paused && reviewing ? "Review your answer" : status}
          </p>
          {status === "Listening" && <p className="mt-1 text-xs text-muted-foreground">Take {take}</p>}
          {question && <p className="mx-auto mt-4 max-w-2xl text-xl font-medium leading-relaxed sm:text-2xl">{question}</p>}
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap justify-center gap-3 border-t border-white/10 bg-background px-4 py-5 text-foreground [&>button]:h-11 [&>button]:rounded-xl">
          {status === "Listening" && <Button onClick={() => stopRecording.current?.()}><Square /> Send answer</Button>}
          {question && !paused && status !== "Preparing feedback" && <Button variant="outline" onClick={() => pause()}>Pause / type</Button>}
          {(status === "Listening" || status === "Transcribing") && (
            <Button variant="outline" onClick={() => listen()}><RotateCcw /> Retry recording</Button>
          )}
          {paused && (
            <>
              {retryAudio && (
                <Button onClick={() => transcribe(retryAudio)}><RotateCcw /> Retry transcription</Button>
              )}
              {draft.trim() && <Button onClick={() => listen(true)}><Mic /> Continue answer</Button>}
              <Button variant="outline" onClick={() => listen()}><RotateCcw /> {take ? "Retry recording" : "Record"}</Button>
              <Button variant="outline" onClick={() => speak(question)}><Volume2 /> Replay</Button>
            </>
          )}
          {status === "Question unavailable" && <Button onClick={() => request(turns)}>Retry question</Button>}
          {status === "Feedback unavailable" && <Button onClick={() => request(turns, true)}>Retry feedback</Button>}
          {status === "Feedback unavailable" ? <Button variant="outline" onClick={() => onComplete(null)}>Back to setup</Button> :
            <Button variant="destructive" disabled={status === "Preparing feedback"} onClick={finish}><PhoneOff /> End interview</Button>}
        </div>
        {paused && <div className="space-y-3 bg-background p-5 text-foreground">
          <Textarea aria-label="Your answer" value={draft} maxLength={4000} onChange={e => setDraft(e.target.value)} placeholder="Type your answer" />
          <Button disabled={!draft.trim() || draft.length > 4000} onClick={() => submit(draft)}>Send answer</Button>
        </div>}
      </div>
      {turns.length > 0 && <div className="space-y-4">
        <h3 className="text-lg font-semibold">Conversation</h3>
        {turns.slice().reverse().map((turn, index) => <div key={turns.length - index} className="space-y-1 border-l-2 pl-4">
          <p className="font-medium">{turn.question}</p><p className="text-muted-foreground">{turn.answer}</p>
        </div>)}
      </div>}
    </section>
  );
}
