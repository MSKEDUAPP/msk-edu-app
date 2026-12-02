# WonderQuest

Practice for primary-school Maths, English, and Science. A parent adds a child, chooses a year level from Foundation to Year 6, and picks interests such as soccer, dinosaurs, space, animals, music, block games, cricket, AFL, or swimming. Quizzes mix ordinary topic questions with interest-themed ones. The themed questions use a curated fact bank: real figures, a source, and the date those figures were true.

This is an independent project. It is not affiliated with any other learning site, and it does not reuse their name, questions, or branding.

## Run it locally

```bash
npm install
npx prisma db push
npm run dev
```

Open [http://127.0.0.1:4321](http://127.0.0.1:4321).

The home page has **Try the demo family**. That account is:

- Email: `demo@wonderquest.local`
- Password: `wonderquest`
- PIN to leave kid mode: `1234`

Maya is in Year 3 (soccer, dinosaurs, space). Omar is in Year 5 (cricket, AFL, swimming, animals).

`npm test` checks that the question bank is well formed and that a quiz mixes interest questions with topic questions.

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

Next.js, TypeScript, Tailwind CSS, shadcn/ui, Prisma, and SQLite. Accounts and progress live in `prisma/dev.db` on this machine.

## What's next

- More questions in every year band, especially Foundation
- Read-aloud for younger children
- Offline quiz packs inside the installed app
- Spaced repetition, so a missed idea comes back a few days later
- A short weekly summary for parents
- A review pass whenever an active player's tally moves
- Timed test papers are deliberately not in this version
