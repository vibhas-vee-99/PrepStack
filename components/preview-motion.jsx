"use client";

import { useState } from "react";
import { Play, Pause, ChartNoAxesCombined, FileText, Mail, Mic, Target, PanelsTopLeft } from "lucide-react";

export function trackLight(event, card = event.currentTarget) {
  if (event.pointerType === "touch") return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--mouse-x", event.clientX - rect.left + "px");
  card.style.setProperty("--mouse-y", event.clientY - rect.top + "px");
}

// Illustrative UI only. These panels never query a signed-in user's data.
const glimpses = {
  resume: (
    <>
      <strong><FileText /> Resume builder</strong>
      <div className="mini-paper surface-inset">
        <b>Experience</b><i /><i /><i />
      </div>
    </>
  ),
  scores: (
    <>
      <strong><Target /> Interview practice</strong>
      <div className="mini-score">
        <svg viewBox="0 0 64 64" fill="none" strokeWidth="5">
          <circle cx="32" cy="32" r="27" stroke="#ffffff29" />
          <circle cx="32" cy="32" r="27" stroke="var(--route-accent)" pathLength="100"
            strokeDasharray="80 100" strokeLinecap="round" transform="rotate(-90 32 32)" />
        </svg>
        <div><b>80%</b>8 of 10 correct</div>
      </div>
    </>
  ),
  salary: (
    <>
      <strong><ChartNoAxesCombined /> Salary ranges</strong>
      <div className="mini-bars">
        {[52, 80, 63, 90, 71, 100, 84].map(height => (
          <i key={height} style={{ height: height + "%" }} />
        ))}
      </div>
    </>
  ),
  letter: (
    <>
      <strong><Mail /> Cover letter</strong>
      <div className="mini-paper surface-inset">
        <b>Dear hiring team,</b><i /><i /><i />
      </div>
    </>
  ),
  voice: (
    <>
      <strong><Mic /> Voice interview</strong>
      <div className="mini-wave">
        {Array.from({ length: 39 }, (_, i) => (
          <i key={i} style={{ height: 6 + Math.round(48 * Math.sin(i * .24) ** 2 * Math.abs(Math.cos(i * 1.8))) }} />
        ))}
      </div>
    </>
  ),
  skills: (
    <>
      <strong><PanelsTopLeft /> Top skills</strong>
      <div className="mini-tags">
        {["React", "SQL", "Python", "TypeScript"].map(skill => <span key={skill}>{skill}</span>)}
      </div>
    </>
  ),
  trend: (
    <>
      <strong><ChartNoAxesCombined /> Performance trend</strong>
      <svg viewBox="0 0 200 60" className="mini-trend">
        <path d="M0 15H200 M0 35H200 M0 55H200" stroke="#ffffff25" strokeDasharray="3 5" />
        <path d="M2 52 Q19 47 26 36 T51 32 T80 26 T109 22 T142 16 T171 15 T196 6"
          fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="196" cy="6" r="4" fill="var(--route-accent)" />
      </svg>
    </>
  ),
  practice: (
    <>
      <strong><Target /> Custom quiz</strong>
      <div className="mini-options">
        <span>Topic <b>JavaScript</b></span>
        <span>Questions <b>10</b></span>
      </div>
    </>
  ),
};

function PreviewStream({ side, cards }) {
  // Both halves have the same trailing spacing for a seamless loop.
  return (
    <div className={`preview-stream stream-${side}`}>
      <div className="stream-track">
        {[0, 1].map(copy => (
          <div className="stream-set" key={copy}>
            {cards.map(name => (
              <div className="surface-elevated glimpse" key={name}>{glimpses[name]}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PreviewMotion() {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;
  const label = paused ? "Resume background motion" : "Pause background motion";
  return (
    <>
      <div className="preview-motion" data-paused={paused} aria-hidden="true">
        <PreviewStream side="left" cards={["resume", "scores", "salary", "letter"]} />
        <PreviewStream side="right" cards={["voice", "skills", "trend", "practice"]} />
      </div>
      <button type="button" className="motion-toggle" aria-label={label} title={label}
        onClick={() => setPaused(value => !value)}>
        <Icon size={13} />
      </button>
    </>
  );
}
