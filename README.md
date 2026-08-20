# Deploying this app for free, with your own domain and your own AI key

This is your AI Studio project, restructured so it runs on a free host instead
of only inside AI Studio. Nothing about the app's design or features changed —
only *how* the AI calls are wired up.

## What changed and why

Your original code ran on a single Express server (`server.ts`) that AI Studio
hosts for you on Google's infrastructure. That works great inside AI Studio,
but Express servers need a machine that's "always on," and free always-on
hosting doesn't really exist anymore (Render/Railway free tiers now sleep or
require a card).

The fix: split the app into two pieces that free hosts *are* built for:

1. **Static frontend** — your React app (`src/`), built by Vite into plain
   HTML/CSS/JS. Free to host anywhere, forever.
2. **Serverless functions** — each `app.post("/api/...")` route from
   `server.ts` is now its own file under `api/`. A serverless host spins each
   one up only when it's called, runs it, and shuts it down — so you're never
   paying for idle server time.

I used **Vercel** for this because its free "Hobby" tier is genuinely free
forever (no credit card, no trial period) and it auto-detects both Vite apps
and an `api/` folder with zero config.

| Old file | New file(s) |
|---|---|
| `server.ts` → `/api/reels/generate` | `api/reels/generate.ts` |
| `server.ts` → `/api/studyplan/generate` | `api/studyplan/generate.ts` |
| `server.ts` → `/api/formula/generate` | `api/formula/generate.ts` |
| `server.ts` → `/api/quiz/generate` | `api/quiz/generate.ts` |
| `server.ts` → `/api/sources/verify` | `api/sources/verify.ts` |
| `server.ts` → `/api/dev/config` | `api/dev/config.ts` |
| (shared data/helpers) | `api/_lib/banks.ts` |

Your React components already call `fetch("/api/reels/generate")` etc., so
**no frontend code needed to change** — the routes line up automatically.

I also fixed 4 real TypeScript errors that were in the original code
(`FormulaSpot.tsx`, `RapidQuiz.tsx`, `ReelPlayer.tsx` ×2) — these were likely
what AI Studio's dev server was choking on. I ran `tsc --noEmit` and
`vite build` against the fixed project and both pass clean.

---

## Part 1 — Get your own free Gemini API key

1. Go to **https://aistudio.google.com/app/apikey**
2. Sign in with any Google account, click **Create API key**.
3. Copy it somewhere safe — you'll paste it into Vercel in Part 3, never into
   your code.

This key is separate from "AI Studio hosting" — it's the same free Gemini API
key type your app was already using, just now one *you* own and control
(usage, quota, and rate limits are yours, not shared with everyone else who
tried your AI Studio app).

Free tier today: Gemini Flash models, ~10 requests/minute, ~1,500
requests/day, no card required. I set the model to `gemini-2.5-flash` in
`api/_lib/banks.ts` (your original code called a model name,
`gemini-3.6-flash`, that doesn't exist — that was likely silently failing and
falling back to the curated question banks every time, which is probably why
questions looked repetitive). `gemini-2.5-flash` is stable and free-tier
eligible; if Google retires it later, that's the one line to change.

---

## Part 2 — Put the code on GitHub

Vercel deploys from a GitHub repo (this is also what makes redeploying free
and automatic every time you push a change).

1. Create a free GitHub account if you don't have one: https://github.com/signup
2. Create a new empty repository (e.g. `spark-study-app`), **don't**
   initialize it with a README.
3. In a terminal, inside this project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/spark-study-app.git
   git push -u origin main
   ```

`.gitignore` already excludes `node_modules`, `.env`, and `dist`, so you won't
accidentally commit your API key or build output.

---

## Part 3 — Deploy to Vercel (free)

1. Go to **https://vercel.com/signup** and sign up with your GitHub account
   (this is what makes it free — no card needed on Hobby).
2. Click **Add New → Project**, select your `spark-study-app` repo.
3. Vercel auto-detects Vite — leave build settings as default
   (`npm run build`, output `dist`).
4. Before clicking Deploy, open **Environment Variables** and add:
   - Key: `GEMINI_API_KEY`
   - Value: *(paste the key from Part 1)*
5. Click **Deploy**.

In under a minute you'll have a live URL like
`spark-study-app.vercel.app` — a real, working, always-online site. Every
`api/*.ts` file becomes a live serverless endpoint automatically, and
`GEMINI_API_KEY` only ever exists on Vercel's servers — it's never sent to
the browser, so it's just as secure as it was inside AI Studio.

To test locally before deploying: `npm i -g vercel`, then `vercel dev` in the
project folder — it serves the Vite app and the `api/` functions together on
one local port.

---

## Part 4 — Get a free domain and connect it

Vercel's own `*.vercel.app` subdomain is already free and permanent — you can
stop here if that's enough. If you want something like `spark.study` instead
of `spark-study-app.vercel.app`, here are genuinely free options (a real
`.com`/`.in` from Namecheap/GoDaddy is *not* free — it's usually ₹700–1500/yr,
so I'm skipping those since you asked for zero cost):

**Option A — is-a.dev (recommended for students, no verification hassle)**
Free subdomains like `spark.is-a.dev`, aimed at student/hobby projects.
1. Fork https://github.com/is-a-dev/register on GitHub.
2. Add a JSON file for your subdomain pointing at Vercel (the repo's README
   has the exact JSON format and a Vercel-specific example).
3. Open a pull request; once merged (usually within a day or two), the domain
   is yours, free, forever.

**Option B — GitHub Student Developer Pack**
If your school email works for verification at
https://education.github.com/pack, it includes a free `.me` domain (via
Namecheap) for one year, and some partners renew free for students. Given
you're IGCSE-level, verification may or may not accept your school email —
worth a try since it's a real branded domain if it works.

**Option C — Freenom-style "free TLDs" (.tk, .ml, etc.)**
I'd actually steer you away from these — that ecosystem has become
unreliable in 2026 (domains get reclaimed without warning, and hosts often
blocklist them). Not worth the frustration for a project you care about.

Once you have a domain from any of the above, connecting it to Vercel is the
same for all of them:
1. In your Vercel project → **Settings → Domains**, type in your domain, click
   **Add**.
2. Vercel shows you a DNS record to add (usually a `CNAME` pointing to
   `cname.vercel-dns.com`).
3. Add that record in your domain's DNS settings (is-a.dev's PR does this
   for you automatically; Namecheap has a DNS tab in your account).
4. Wait a few minutes to a few hours for DNS to propagate — Vercel's
   dashboard will show a green checkmark once it's live, and issues a free
   HTTPS certificate automatically.

---

## Where the AI is (and isn't) already wired in

Every AI-touching feature already calls Gemini server-side, with a graceful
fallback to a curated question/reel/formula bank if the API call fails or the
key is missing — this was good design in your original code, I kept it as-is:

- **Reels feed** (`api/reels/generate.ts`) — generates fresh reel scripts +
  micro-quizzes per subject.
- **Study plan** (`api/studyplan/generate.ts`) — personalized plan at
  onboarding.
- **Formula Spot** (`api/formula/generate.ts`) — generates a formula problem
  with worked solution.
- **1-by-1 Rapid Quiz** (`api/quiz/generate.ts`) — this is the one you said
  wasn't randomizing. It was working correctly, but the invalid model name
  meant it was *silently* always hitting the fallback bank (which only had a
  handful of questions per subject — hence "always the same"). With a real
  key + valid model name, it now calls Gemini live for a genuinely new
  question each time, only falling back if Gemini is unreachable.
- **Source verification** (`api/sources/verify.ts`) — uses Gemini's Google
  Search grounding tool to cite real sources.

Nothing further needs wiring — once `GEMINI_API_KEY` is set in Vercel, every
one of these starts using your key automatically. If you ever want *more*
AI-driven parts (e.g. an AI chat tutor), the pattern to copy is always the
same: add a new file under `api/`, call `getGenAI()` from `api/_lib/banks.ts`,
and `fetch("/api/your-new-route")` from a component.

## One thing worth knowing about the video IDs

The curated fallback library (`REELS_LIBRARY` in `api/_lib/banks.ts`) has
some YouTube IDs that don't actually resolve to real videos (this is what you
flagged earlier — "the videos are different/not working"). These were
placeholder IDs from the AI Studio generation, not verified by me. Once your
Gemini key is live, the reels feed mostly bypasses this bank anyway (it only
falls back if the AI call fails) — but if you want the fallback state to look
polished too, swap in real YouTube video IDs for each subject by editing that
file directly.

## Live "students online now" count (for your school pilot)

This tracks how many browser tabs/devices are actively using the app right
now — useful for watching your pilot run live. It needs one free piece of
storage connected (a tiny Redis database), which is a couple of clicks in
Vercel's dashboard — no separate account, no card.

**Setup (do this once, after your first deploy):**
1. In your Vercel project, go to the **Storage** tab → **Create Database**.
2. Pick **Redis** (powered by Upstash) → choose the free plan → **Continue**.
3. Vercel connects it to your project automatically and injects the
   `KV_REST_API_URL` / `KV_REST_API_TOKEN` environment variables — you don't
   need to copy/paste anything.
4. Redeploy (Vercel → Deployments → ⋯ → Redeploy) so the new env vars take
   effect.

**How it works:** every open tab pings `/api/presence/ping` every 10 seconds
with a random session ID (`src/hooks/usePresenceHeartbeat.ts`). A Redis
sorted set keeps the last-seen time per session; anyone not seen in the last
25 seconds drops off automatically. `/api/presence/count` just counts what's
left.

**Where to view it:** open the app, unlock the **Dev Portal** (the same
passcode-gated panel already in the app — passcodes are `kdev0211`,
`314159`, or `dev2026`, set in `DevPortalModal.tsx`, change these before
your pilot). You'll see a live "Students Online Right Now" counter that
refreshes every 5 seconds.

If you skip this setup, the app works exactly as before — the counter just
shows "—" instead of a number.

## Renaming the app

Search-and-replace `"Smart Practice & AI Reel Knowledge"` / `SPARK` across
`metadata.json`, `index.html` (the `<title>`), and `public/manifest.webmanifest`
once you've picked a name — I left these as placeholders per your instructions.
