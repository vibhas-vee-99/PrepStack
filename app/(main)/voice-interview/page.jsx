import { Mic as ToolIcon } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { listResumeVersions } from "@/actions/resume";
import Waveform from "./waveform";
import VoiceInterview from "./voice-interview";

export default async function VoicePage() {
  const { userId } = await auth();
  const versions = await listResumeVersions();
  return (
    <div className="py-3">
      <header className="relative mb-5 overflow-hidden surface-elevated voice-hero px-6 py-7 text-white md:px-9 md:py-9">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[42%] opacity-25 sm:opacity-100">
          <Waveform />
        </div>
        <h1 className="tool-title relative text-3xl font-semibold tracking-tight md:text-5xl"><ToolIcon aria-hidden="true" />AI Voice Interview</h1>
        <p className="relative mt-3 max-w-sm text-sm text-muted-foreground">Your answers guide the follow-ups. The interview ends when time runs out.</p>
      </header>
      <VoiceInterview versions={versions} userId={userId} />
    </div>
  );
}
