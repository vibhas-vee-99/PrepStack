import { PreviewMotion } from "@/components/preview-motion";
import ProductTour from "@/components/product-tour";
import { ArrowUpRight, Check, Paperclip } from "lucide-react";
import HeroSection, { SpotlightCard } from "@/components/hero";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

function ResumeSample() {
  return (
    <div className="resume-sample">
      <div><strong>Alex Morgan</strong><span>Product designer</span></div>
      <div><b>Experience</b><i /><i /><i /></div>
    </div>
  );
}

function LetterSample() {
  return (
    <div className="letter-sample">
      <span><Paperclip size={14} /> Cover letter.pdf</span>
      <small><Check size={13} /> Saved</small>
    </div>
  );
}

function PracticeSample() {
  return (
    <div className="practice-sample">
      <div>
        <svg viewBox="0 0 64 64" fill="none" strokeWidth="5">
          <circle cx="32" cy="32" r="28" stroke="#ffffff18" />
          <circle cx="32" cy="32" r="28" stroke="var(--route-accent)" strokeLinecap="round"
            pathLength="100" strokeDasharray="80 100" transform="rotate(-90 32 32)" />
        </svg>
        80%
      </div>
      <span>8 of 10 correct<small>SQL practice</small></span>
    </div>
  );
}

function VoiceSample() {
  return (
    <div className="voice-sample">
      <div>
        {Array.from({ length: 64 }, (_, i) => {
          const envelope = Math.sin(i * 0.16) ** 4 + 0.25;
          const height = 4 + envelope * (12 + 38 * Math.sin(i * 1.93) ** 2);
          return <i key={i} style={{ height: Math.round(height) }} />;
        })}
      </div>
      <small>00:24</small>
    </div>
  );
}

const tools = [
  { title: "Resume Builder", href: "/resume", visual: ResumeSample, span: "md:col-span-7",
    detail: "Tailor your experience to each role and save separate versions." },
  { title: "Cover Letters", href: "/ai-cover-letter", visual: LetterSample, span: "md:col-span-5",
    detail: "Connect your experience to the job description." },
  { title: "Interview Practice", href: "/interview", visual: PracticeSample, span: "md:col-span-5",
    detail: "Choose a skill or practice for a specific job posting." },
  { title: "AI Voice Interview", href: "/voice-interview", visual: VoiceSample, span: "md:col-span-7",
    detail: "Answer aloud and get follow-up questions based on your resume and responses." },
];

const questions = [
  ["Can I keep a resume for each role?", "Yes. Open Resume Builder, name a new version and select Save as copy. You can switch between versions and download each as a PDF."],
  ["How do I practice for a specific job?", "Choose Practice for a job posting in Interview Practice. Paste the job description to get questions tailored to the role."],
  ["What happens during a voice interview?", "Choose a saved resume, upload a PDF or paste the text. Select a role and duration, then speak or type your answers. The interviewer adapts its follow-ups as you go."],
  ["Where can I review my progress?", "Interview Practice shows your average score, latest result and quiz history. Open a past quiz to review your answers and feedback."],
];

export default function Home() {
  return (
    <div className="landing" data-theme="home">
      <PreviewMotion />
      <HeroSection />
      <section className="home-tools" aria-labelledby="tools-title">
        <h2 id="tools-title">Tools for your next application</h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {tools.map(({ title, href, visual: Visual, span, detail }) => (
            <SpotlightCard key={href} href={href} className={span}>
              <h3>{title}<ArrowUpRight size={20} /></h3>
              <p>{detail}</p>
              <div className="surface-inset tool-sample" aria-hidden="true"><Visual /></div>
            </SpotlightCard>
          ))}
        </div>
        <ProductTour interview />
      </section>
      <dl className="home-metrics">
        <div><dt>Application tools</dt><dd>4</dd></div>
        <div><dt>Quiz modes</dt><dd>3</dd></div>
        <div><dt>Voice sessions</dt><dd>5–30 min</dd></div>
      </dl>
      <section className="home-faq">
        <h2>Frequently asked questions</h2>
        <Accordion type="single" collapsible>
          {questions.map(([question, answer]) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
