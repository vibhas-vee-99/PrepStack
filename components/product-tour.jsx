"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./ui/dialog";

const trailer = "/prepstack-tour.mp4";

export default function ProductTour({ interview = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <Dialog onOpenChange={open => { if (open) setFailed(false); }}>
      {interview ? (
        <DialogTrigger asChild>
          <button type="button" className="tour-chapter surface-inset">
            <span className="surface-pill-active"><Play size={16} aria-hidden="true" /></span>
            <span>See a voice interview<small>Start at 0:35 for setup, questions and feedback</small></span>
            <svg viewBox="0 0 270 54" aria-hidden="true">
              {Array.from({ length: 54 }, (_, i) => {
                const height = Math.round(2 + 22 * Math.sin(i * .13) ** 2 * Math.cos(i * .76) ** 2);
                return <path key={i} d={`M${i * 5 + 2} ${27 - height}v${height * 2}`} />;
              })}
            </svg>
          </button>
        </DialogTrigger>
      ) : (
        <Button size="lg" variant="outline" asChild>
          <DialogTrigger><Play aria-hidden="true" /> Watch trailer</DialogTrigger>
        </Button>
      )}
      <DialogContent className="tour-player">
        <DialogTitle>PrepStack <span>Product tour</span></DialogTitle>
        <DialogDescription className="sr-only">
          One minute of animated examples, from tailoring a resume to answering interview questions.
          Instrumental music with no spoken dialogue.
        </DialogDescription>
        {failed ? (
          <p className="p-5 text-sm">
            This browser couldn’t play the tour. <a className="underline" href={trailer} download>Download the MP4</a>
          </p>
        ) : (
          <video
            aria-label="PrepStack product tour"
            src={interview ? trailer + "#t=35" : trailer}
            controls autoPlay playsInline
            onError={() => setFailed(true)}
          >
            <track kind="captions" src="/prepstack-tour.vtt" srcLang="en" label="English" />
          </video>
        )}
      </DialogContent>
    </Dialog>
  );
}
