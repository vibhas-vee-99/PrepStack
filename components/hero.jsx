"use client";

import { useState } from "react";
import { trackLight } from "./preview-motion";
import Link from "next/link";
import {
  ArrowUpRight, AudioLines, ChartNoAxesCombined, FileText,
  Mail, Mic, Target, PanelsTopLeft,
} from "lucide-react";
import ProductTour from "./product-tour";
import { Button } from "./ui/button";

const tools = [
  [ChartNoAxesCombined, "Industry insights", "/dashboard"],
  [FileText, "Resume builder", "/resume"],
  [Mail, "Cover letters", "/ai-cover-letter"],
  [Target, "Practice", "/interview"],
  [Mic, "Voice interview", "/voice-interview"],
];

const samples = [
  { label: "7 days", scores: [64, 72, 67, 79, 75, 81, 86], accuracy: [92, 80, 74] },
  { label: "30 days", scores: [50, 61, 57, 68, 60, 65, 73, 59, 64, 72, 67, 79, 75, 81, 86], accuracy: [84, 76, 68] },
];

export function SpotlightCard({ href, children, className }) {
  return (
    <Link href={href} className={`surface-elevated tool-card ${className}`} onPointerMove={trackLight}>
      {children}
    </Link>
  );
}

function ScoreChart({ scores }) {
  const points = scores.map((score, i) => [6 + 408 * i / (scores.length - 1), (100 - score) * 2]);
  const curve = points.reduce((path, [x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [prevX, prevY] = points[i - 1];
    const mid = (x + prevX) / 2;
    return path + ` C${mid} ${prevY},${mid} ${y},${x} ${y}`;
  }, "");
  return (
    <svg viewBox="0 0 420 120" aria-hidden="true">
      <defs>
        <linearGradient id="score-fill" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".13" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[18, 48, 78, 108].map(y => <path key={y} d={`M0 ${y}h420`} stroke="#ffffff1c" strokeDasharray="3 5" />)}
      <path d={curve + " V120 H6Z"} fill="url(#score-fill)" />
      <path d={curve} fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="414" cy={points.at(-1)[1]} r="5" fill="var(--route-accent)" />
    </svg>
  );
}

function WorkspacePreview() {
  const [period, setPeriod] = useState(0);
  const { scores, accuracy } = samples[period];
  const average = Math.round(scores.reduce((total, value) => total + value, 0) / scores.length);
  return (
    <section className="workspace-preview surface-elevated" aria-label="Sample dashboard" onPointerMove={trackLight}>
      <header>
        <h2><PanelsTopLeft size={18} /> Career overview</h2>
        <small>Sample data</small>
        <div role="group" aria-label="Sample reporting period" className="period-picker surface-inset">
          <span className="surface-pill-active" aria-hidden="true" />
          {samples.map(({ label }, i) => (
            <button key={label} type="button" aria-pressed={period === i} onClick={() => setPeriod(i)}>{label}</button>
          ))}
        </div>
      </header>
      <div className="preview-body">
        <nav aria-label="Career tools" className="surface-inset">
          {tools.map(([Icon, label, href]) => (
            <Link href={href} key={href} aria-label={label} title={label}><Icon size={16} /><span>{label}</span></Link>
          ))}
        </nav>
        <Link href="/interview" className="preview-chart surface-inset">
          <span>Interview scores <ArrowUpRight size={16} /></span>
          <strong aria-live="polite">{average}% <small>Average across {scores.length} quizzes</small></strong>
          <ScoreChart scores={scores} />
        </Link>
        <Link className="preview-skills surface-inset" href="/interview/mock">
          <span>Skill accuracy <ArrowUpRight size={16} /></span>
          {["JavaScript", "SQL", "React"].map((skill, i) => (
            <div key={skill}>
              <span>{skill} <b>{accuracy[i]}%</b></span>
              <div className="surface-inset skill-track"><i style={{ width: accuracy[i] + "%" }} /></div>
            </div>
          ))}
        </Link>
      </div>
    </section>
  );
}

export default function HeroSection() {
  return (
    <section className="career-hero">
      <div className="hero-stage">
        <Link href="/voice-interview" className="voice-link"><AudioLines size={16} /> Try a voice interview <ArrowUpRight size={13} /></Link>
        <h1>Your AI career coach<br /><span>for the next move.</span></h1>
        <p>Tailor your resume, explore salary trends and practice interviews with feedback based on your answers.</p>
        <div className="hero-actions">
          <Button size="lg" asChild><Link href="/dashboard">Get started <ArrowUpRight /></Link></Button>
          <ProductTour />
        </div>
      </div>
      <div className="showcase"><WorkspacePreview /></div>
    </section>
  );
}
