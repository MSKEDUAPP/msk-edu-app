# Deploy WonderQuest on Vercel (Hobby) and Neon (free)

WonderQuest is a Next.js app. Questions are part of the code. Parent accounts, child profiles, quizzes, and progress live in Postgres. Vercel runs the website. Neon runs the database. Both have a free tier that fits this app.

You do this once, in order. Each step says what to click and what to copy.

## Before you start: this Origin repo cannot be connected to Vercel yet

This project is stored on **Origin**, Cursor's own git host (`origin.cursor.com`). It is not a GitHub, GitLab, or Bitbucket repository.

Vercel's Hobby plan connects a project to **GitHub, GitLab, or Bitbucket**. It does not connect to Origin. While this stays an unpublished Origin draft, the Vercel dashboard will not show this repository in the import list.

What you do by hand:

1. In Cursor, publish this project to GitHub (the control that creates a real repository). GitHub is the simplest choice for Vercel.
2. Wait until you can open the new repository on github.com.
3. Then follow the Vercel steps below and import **that GitHub repository**, not the Origin address.

Until that GitHub repository exists, stop at the Neon steps if you like, but do not expect Vercel to see this Origin project.

## 1. Create the Neon database

1. Go to [https://neon.tech](https://neon.tech) and create a free account.
2. Create a project.
   - Name it `wonderquest`.
   - Pick the region closest to the people who will use the site. You will pick the same region in Vercel later.
   - Postgres 16 is fine.
3. Open the project. Neon shows a connection string. You need **two** strings.
   - **Pooled connection.** In the connection box, turn on **Pooled connection** (sometimes called the pooler). Copy that string. The host name contains `-pooler`.
   - **Direct connection.** Turn pooled connection off and copy the other string. The host name does not contain `-pooler`.

Keep both somewhere temporary, such as a notes file on your computer. They contain the database password. Do not commit them, and do not paste them into chat.

If the string does not already end with a question mark and options, add this to the **pooled** string only:

```text
?sslmode=require&pgbouncer=true&connection_limit=1
```

If it already has `?sslmode=require`, add `&pgbouncer=true&connection_limit=1` instead of a second `?`.

Add `?sslmode=require` to the **direct** string if it is not already there. Do not add `pgbouncer=true` to the direct string.

## 2. Environment variables

Set these in Vercel later (step 4). Names must match exactly.

| Name | Required | Value |
|---|---|---|
| `DATABASE_URL` | Yes | The **pooled** Neon string from step 1. |
| `DIRECT_URL` | Yes | The **direct** Neon string from step 1. Migrations use this. The running site uses `DATABASE_URL`. |
| `LLM_API_KEY` | No | Leave empty. The built-in questions and coach work without it. If you want fresh questions and the model-written hint, paste a key from an OpenAI-compatible provider. |
| `LLM_BASE_URL` | No | Only if you set a key. Use `https://api.openai.com/v1` for OpenAI, or your provider's base URL. No slash at the end. |
| `LLM_MODEL` | No | Only if you set a key. Example: `gpt-4o-mini`. |
| `SEED_DEMO` | No | Leave unset on Vercel. Set it to `true` only on your own computer when you want the demo family created. |

There is **no session secret to generate**. Each login creates a random token and stores it in Postgres. The cookie only holds that token. Passwords and the parent PIN are stored as bcrypt hashes, not as plain text. You do not create a `SESSION_SECRET`.

`NODE_ENV` is set by Vercel. Do not add it yourself. Production mode turns on the Secure flag for the login cookie, so the browser sends it on the HTTPS site Vercel gives you.

## 3. Create the Vercel project

1. Go to [https://vercel.com](https://vercel.com) and create a Hobby account.
2. Click **Add New…** then **Project**.
3. Import the **GitHub** repository you published in the first section. If WonderQuest is not in the list, the GitHub connection is missing or the repository is still only on Origin. Fix that before continuing.
4. Framework preset: **Next.js**. Vercel reads `vercel.json`, which builds with:

```bash
prisma generate && prisma migrate deploy && next build
```

That command creates the database tables on every deploy. You do not run a separate migrate command on Vercel's servers.

5. Root directory: leave blank if the Next.js app is the top of the repository.

## 4. Add the environment variables in Vercel

On the import screen, open **Environment Variables**.

Add `DATABASE_URL` and `DIRECT_URL` for **Production**, **Preview**, and **Development**. Paste the Neon strings from step 1. Do not wrap them in quotes in the Vercel form.

Leave `LLM_API_KEY` empty unless you have a key. Do not add `SEED_DEMO` on Vercel.

Click **Deploy**. The first deploy applies the migration in `prisma/migrations`.

If the deploy fails with a database error, the usual cause is using the pooled string for `DIRECT_URL`, or swapping the two URLs. Pooled host goes in `DATABASE_URL`. Direct host goes in `DIRECT_URL`.

## 5. Optional: create the demo family in Neon

The live site starts empty. Parents sign up from the home page. To put the demo family into Neon, run this on your computer, with the **direct** Neon string:

```bash
DATABASE_URL="postgresql://…direct-host…/neondb?sslmode=require" \
DIRECT_URL="postgresql://…same-direct-host…/neondb?sslmode=require" \
SEED_DEMO=true \
npx prisma db seed
```

Demo login after that:

- Email: `demo@wonderquest.local`
- Password: `wonderquest`
- PIN: `1234`

Children: Pip (Foundation), Leo (Year 1), Maya (Year 3), Omar (Year 5).

Do not set `SEED_DEMO` on Vercel. The seed is a one-off command, not part of the website.

## 6. Check the live site

Open the `https://` address Vercel shows.

- The padlock is on. The service worker and the install prompt use this HTTPS address. Paths in the manifest and `public/sw.js` are relative, so they follow whatever domain Vercel gives you.
- Sign up a parent, add a child, and start a quiz. Or use the demo family if you seeded it.
- Log out and log in again. If the site forgets you immediately, `DATABASE_URL` is wrong or the cookie was set on a different host.

## Local development with Docker

This is the same Postgres the app expects, running on your machine. Port **54329** is used so it does not collide with another Postgres on 5432.

```bash
docker compose up -d
cp .env.example .env
npm install
npm run db:migrate
SEED_DEMO=true npm run db:seed
npm run dev
```

Open [http://127.0.0.1:4321](http://127.0.0.1:4321). `npm run dev` stays in development mode, so the login cookie is allowed on `http://127.0.0.1`.

A Neon dev branch works too. Create a branch in the Neon dashboard, put that branch's pooled string in `DATABASE_URL` and its direct string in `DIRECT_URL`, then run `npm run db:migrate`.

## What lives where

- Questions, facts, and hints are files in `src/content`. They deploy with the app. They are not rows you insert by hand.
- Weekly player tallies are updated in Postgres the first time someone opens the parent dashboard. The starting numbers are bundled from `content/live-tallies.json`.
- The service worker only caches icons, the saved-pack pages, and static files. It does not need a disk on the server.
