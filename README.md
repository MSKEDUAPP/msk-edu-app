# WonderQuest

This repository is [MSKEDUAPP/msk-edu-app](https://github.com/MSKEDUAPP/msk-edu-app). The app inside it is WonderQuest.

Practice for primary-school Maths, English, and Science. A parent adds a child, chooses a year level from Foundation to Year 6, and picks interests such as soccer, dinosaurs, space, animals, music, block games, cricket, AFL, or swimming. Quizzes mix ordinary topic questions with interest-themed ones. The themed questions use a curated fact bank: real figures, a source, and the date those figures were true.

This is an independent project. It is not affiliated with any other learning site, and it does not reuse their name, questions, or branding.

## Run it locally

Question text lives in the app, not in the database. Accounts, quizzes, and progress need Postgres.

With Docker:

```bash
npm install
docker compose up -d
cp .env.example .env
npm run db:migrate
SEED_DEMO=true npm run db:seed
npm run dev
```

Open [http://127.0.0.1:4321](http://127.0.0.1:4321).

Hosting on Vercel and Neon is written out in [DEPLOY.md](DEPLOY.md).

The home page has **Try the demo family**. That account is:

- Email: `demo@wonderquest.local`
- Password: `wonderquest`
- PIN to leave kid mode: `1234`

The demo family has four children:

- Pip, Foundation: animals, dinosaurs, music
- Leo, Year 1: soccer, space, swimming
- Maya, Year 3: soccer, dinosaurs, space
- Omar, Year 5: cricket, AFL, swimming, animals

Foundation, Year 1, and Year 2 quizzes stay inside the early bank: short sentences, numbers mostly within 20, and big answer buttons. A child in those years is not given Year 3 work just to fill a quiz.

`npm test` checks that the question bank is well formed and that a quiz mixes interest questions with topic questions.

## Several children, one parent

A parent account can hold as many child profiles as you need. Each child has their own year level, interests, points, streak, and badges. There is no separate child password. The 4-digit PIN is what leaves kid mode and opens the parent dashboard.

## Weekly tallies

Only figures that still change are on a weekly clock: Cristiano Ronaldo, Lionel Messi, and Sam Kerr. Rules of the game, retired records, and science facts stay as they are. Weekly is the right pace. A daily change would move the answer under a child who is still practising that fact, and match reports are not published on a tidy daily schedule.

The checked numbers live in `content/live-tallies.json`. The app applies that file when a tally is due, which is seven days after the last check. It does not invent a new total. To publish a newer verified tally, edit the JSON (`asOf` must be a later date) and run:

```bash
npm run facts:refresh -- --force
```

Without `--force`, the command only applies a newer file when the last check is at least seven days old. The parent dashboard shows the next check date.

## Help, read-aloud, and coming back

Each question has **Read aloud** (the device voice, Australian English when the phone has it) and **Help me**. The first hint tells the child what to look at and does not name the answer. **Explain it** then walks through the working. If `LLM_API_KEY` is set, those hints can be written fresh for the year level. If the model repeats the answer too early, or the key is missing, the built-in guide is used.

The child home has a daily quest worth 15 bonus points, a seven-day streak, a level (Spark, Scout, Ranger, Captain, Legend), and the next badge they are close to.

## Saved packs

On the child home, **Save a pack** stores a Maths, English, and Science quiz on the device and earns the Packed and ready badge. **Open saved pack** plays them with the same check-and-explain flow, including read-aloud. Scores wait on the device and sync the next time that page is opened online. Points are awarded for live quizzes; a synced offline quiz updates topic progress.

Open the saved pack once while online so the page can be cached. After that, the pack can open without a connection.

## Fresh questions from an API

The app runs with no API key. Copy `.env.example` to `.env` and leave `LLM_API_KEY` empty to stay on the seeded bank.

To mix in a couple of freshly written questions, set an OpenAI-compatible chat completions API:

```bash
LLM_API_KEY=your-key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

Any OpenAI-compatible endpoint works. The generator may only use facts from the bank. A question is kept when it names one of those facts and quotes one of that fact's anchor strings. If the call fails, times out, or the key is missing, the quiz is built entirely from the seeded questions. The parent dashboard says whether fresh questions are on.

## What this version includes

- Parent account with email and password, and more than one child profile
- Year level from Foundation (Prep, Kindergarten, or Reception) through Year 6
- Subjects and topics lined up with Australian curriculum strands
- Short quizzes with instant feedback and a short explanation
- Interest questions across all three subjects for nine interests, including several year bands
- Points, a streak counted in Australia/Sydney days, and badges
- A parent dashboard with accuracy, recent quizzes, strengths, and topics to focus on
- A 4-digit PIN before a child can open parent settings
- A web app manifest and service worker so it can be installed on a phone or tablet

Practice needs a connection. The service worker makes the site installable; it does not store a full offline quiz pack.

## Facts, and how current they are

Sports totals for players who are still competing change. Those questions say "about" and name the publication date, including November 2026 tallies for Ronaldo (987) and Messi (937), and Sam Kerr's Matildas tally as of 9 June 2026 (75). Finished records, such as Don Bradman's average of 99.94 and Tony Lockett's 1,360 goals, are career totals. Science and rules-of-the-game facts are the standing figures used by NASA, museums, and the laws of each sport. When two public counters disagree by a few goals, the explanation says so.

## Stack

Next.js, TypeScript, Tailwind CSS, shadcn/ui, Prisma, and Postgres. Questions are bundled with the app. Accounts and progress live in Postgres (Docker locally, Neon when hosted). Nothing is written to the server disk at runtime.

## What's next

- Spaced repetition, so a missed idea comes back a few days later
- A short weekly email for parents
- Points for synced offline quizzes, once we are sure a shared device cannot submit the same pack twice for a bonus
- Timed test papers are deliberately not in this version
