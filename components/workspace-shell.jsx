"use client";

import { usePathname } from "next/navigation";
import { PreviewMotion, trackLight } from "./preview-motion";

const themes = {
  resume: "resume",
  "ai-cover-letter": "cover-letter",
  interview: "interview",
  quiz: "interview",
  "voice-interview": "voice",
};

function followPointer(event) {
  const card = event.target.closest(".surface-elevated");
  if (card) trackLight(event, card);
}

export default function WorkspaceShell({ children, className = "" }) {
  const section = usePathname().split("/")[1];
  return (
    <div className="workspace-shell" data-theme={themes[section] || "home"}>
      <PreviewMotion />
      <div className={`studio ${className}`} onPointerMove={followPointer}>
        {children}
      </div>
    </div>
  );
}
