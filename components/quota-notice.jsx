"use client";

import { useEffect, useState } from "react";

export default function QuotaNotice({ result }) {
  const [remaining, setRemaining] = useState(result.retryAfter);
  useEffect(() => {
    if (!result.retryAfter) return;
    const end = Date.now() + result.retryAfter * 1000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [result]);

  if (!result.retryAfter) return result.error;
  if (!remaining) return "You can retry now.";
  const time = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
  return (
    <span>
      {result.status === 429 ? "AI usage limit reached." : "AI temporarily unavailable."}
      {" "}Try again in <span className="tabular-nums" role="timer">{time}</span>.
    </span>
  );
}
