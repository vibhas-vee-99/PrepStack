# PrepStack

[Open PrepStack](https://getprepstack.vercel.app)

PrepStack is a career prep app for building résumés, practicing interviews, and preparing for specific job postings. Sign in and complete onboarding to set your industry and skills.

## What you can do

| Feature | How it works |
| --- | --- |
| Industry dashboard | Explore AI-generated salary estimates, hiring trends, and recommended skills for your industry. |
| Résumé builder | Write and improve your résumé, save named versions, and print or save a PDF. |
| Interview practice | Generate a quiz from your profile skills or choose the skills and question count yourself. Review past results to track progress. |
| Job posting practice | Compare a saved résumé with a pasted job description and see which requested skills are supported by the résumé. |
| AI voice interview | Upload a text-based résumé PDF, select a saved résumé, or paste résumé text. Choose a role, focus, difficulty, and duration, then answer spoken questions by voice or typing. The interviewer asks follow-ups and provides feedback at the end. |
| Cover letter generator | Create, edit, and save a cover letter tailored to a job description. |

## Run locally

You'll need Node.js 20.9 or later, npm, a PostgreSQL database, and Clerk and Groq accounts.

```bash
git clone https://github.com/vibhas-vee-99/PrepStack.git prepstack
cd prepstack
```

Create a `.env` file in the project root with your own values:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your_clerk_publishable_key"
CLERK_SECRET_KEY="your_clerk_secret_key"
GROQ_API_KEY="your_groq_api_key"
```

Keep `.env` out of Git. Apply the checked-in migrations to a database intended for local development, then start the app:

```bash
npm ci
npx prisma migrate deploy
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, run `npm run build`. Run `npm run lint` to check the source with ESLint.

## AI request limits

Before deploying, set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` as server-only environment variables from the same Upstash Redis database. All deployments using a shared Groq quota should use the same rate-limit store. Missing credentials or a Redis failure block new AI calls. Previously saved work remains accessible. No Prisma migration is needed for the limiter.

With both credentials absent, `npm run dev` uses temporary counters in each local process. For a local production preview only, set `SENSAI_LOCAL_LIMITS=1` before running `npm start`. This option is ignored on Vercel. Restarting the local process clears memory counters.

Each user has rolling one-minute and 24-hour allowances in `lib/rate-limit.mjs`. A quiz consumes one user slot and reserves one model request per batch upfront. Failed generations still count. Follow-up questions and feedback can use the last GPT request per minute and the last five per day. A busy dashboard serves cached insights when available. Quiz results save even if the optional tip is skipped.

Match the following request budgets to your Groq account before deploying. These defaults are application settings. Groq can independently enforce token and audio duration limits.

| Model | Requests per minute | Requests per 24 hours |
| --- | --- | --- |
| GPT-OSS | `GROQ_GPT_RPM=10` | `GROQ_GPT_RPD=100` |
| Llama | `GROQ_LLAMA_RPM=15` | `GROQ_LLAMA_RPD=100` |
| Whisper | `GROQ_WHISPER_RPM=10` | `GROQ_WHISPER_RPD=100` |

Run `node --test tests/rate-limit.test.mjs` to check rolling limits and concurrent reservations without calling Groq.

## How the app is built

- **Next.js App Router and React** handle the UI and server actions. **Clerk** handles sign-in, and **Prisma with PostgreSQL** stores profiles, assessments, résumés, cover letters, and industry insights.
- **Groq** generates interview questions and feedback and powers other AI features. The browser reads voice interview questions aloud with speech synthesis. `/api/voice` accepts recorded audio and uses Groq Whisper to transcribe it. Microphone access requires browser permission. Typed answers are available when recording is unavailable.
- **Inngest** serves the weekly industry insight refresh through `/api/inngest`. Register the endpoint with Inngest to run the scheduled job in a deployment.
