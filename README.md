# SPARK - Smart Practice & AI Reel Knowledge

Study reels, rapid quizzes, formula practice and an AI doubt solver for high
school board exams. React + Vite frontend, Vercel serverless functions in
`api/`, Google Gemini for the AI.

---

## Deploy to Vercel - step by step

You need: a GitHub account, a Vercel account, and your Gemini API key.
No software has to be installed on your computer.

### Step 1 - Put the code on GitHub

1. Go to https://github.com and sign in (or sign up - free).
2. Click the **+** (top right) -> **New repository**.
3. Repository name: `spark-study-app`. Choose **Private** (recommended) or Public.
   Leave "Add a README", ".gitignore" and "license" all **unticked**.
   Click **Create repository**.
4. On the next page click the link **"uploading an existing file"**.
5. Open this project folder on your computer, select **everything inside it**
   (`api`, `public`, `src`, `index.html`, `package.json`, `package-lock.json`,
   `vercel.json`, `tsconfig.json`, `vite.config.ts`, `README.md`, `.gitignore`,
   `.env.example`, `metadata.json`) and drag them into the GitHub page.
   - Drag the *contents* of the folder, not the folder itself - `package.json`
     must end up at the top level of the repository.
   - Never upload a `node_modules` folder or any `.env` / `.env.local` file.
6. Wait until every file has finished uploading, then click **Commit changes**.
7. Check: the repository's main page should list `api`, `public`, `src` and
   `package.json` at the top level.

### Step 2 - Create the Vercel project

1. Go to https://vercel.com/signup and choose **Continue with GitHub**.
2. Click **Add New... -> Project**.
3. Find `spark-study-app` and click **Import**. (If it isn't listed, click
   "Adjust GitHub App Permissions" and give Vercel access to the repository.)
4. On the configure screen:
   - **Framework Preset:** Vite (detected automatically)
   - **Root Directory:** `./` - leave it as is
   - **Build and Output Settings:** leave everything as default
     (`vercel.json` already sets `npm run build` and `dist`)
5. Open **Environment Variables** and add:
   - Key: `GEMINI_API_KEY`
   - Value: your Gemini API key (paste it exactly, no quotes or spaces)
6. Click **Deploy** and wait about 1 minute for "Congratulations!".

### Step 3 - Check it works (2 minutes)

1. Open your site, e.g. `https://spark-study-app.vercel.app`.
2. Open `https://YOUR-SITE.vercel.app/api/dev/config?test=1`
   - `"hasGeminiKey": true` means the key is set.
   - `"aiTest": { "ok": true, "model": "gemini-..." }` means the AI really works.
   - If `ok` is `false`, the `error` text says why (wrong key, billing, etc.).
3. In the app: the Reels tab shows a video immediately. After a few seconds
   the bottom bar says **"✨ New AI reels added"**. The **Ask AI** tab answers questions.
4. On your phone: open the site in Chrome (Android) or Safari (iPhone) and use
   **Install** (top bar) -> "Add to Home Screen".

### Already had a Vercel project for this app?

You can reuse it: connect it to the new repository (Project -> Settings -> Git),
then check these settings, because a wrong old setting is a common reason an
app fails to show up:

- **Settings -> Build and Deployment:** Framework = Vite, Root Directory empty,
  and all "Override" switches **off**.
- **Settings -> Environment Variables:** `GEMINI_API_KEY` exists and is ticked
  for **Production**, **Preview** and **Development**.
- After changing any setting or variable: **Deployments -> ⋯ (on the latest
  one) -> Redeploy**. Changes only take effect after a redeploy.

---

## Updating the app later

Every change pushed to GitHub redeploys the site automatically in about 1 minute.

- **Small edit:** open the file on github.com -> pencil icon -> edit -> **Commit changes**.
- **New files from your computer:** repository page -> **Add file -> Upload files** ->
  drag them in (same folder structure) -> **Commit changes**.
- **Easiest for regular updates:** install **GitHub Desktop**
  (https://desktop.github.com), then File -> Clone repository -> pick
  `spark-study-app`. Edit files in that folder, then in GitHub Desktop write a
  summary, click **Commit to main**, then **Push origin**.

---

## Protect your paid API key

- The key lives only in Vercel's environment variables. It is never sent to the
  browser and is not in this code. Never paste it into a file in GitHub.
- Set a spending limit / budget alert for the Google Cloud project that owns the
  key (Google Cloud console -> Billing -> Budgets & alerts), so a surprise bill is impossible.
- The API routes have a built-in per-IP rate limit (300 AI requests per 10
  minutes by default; change with the `AI_RATE_LIMIT` variable). It's stronger
  if you connect Redis (below).
- If the key is ever leaked: delete it in Google AI Studio, create a new one,
  update `GEMINI_API_KEY` in Vercel, and redeploy.

## Optional settings (Vercel -> Settings -> Environment Variables)

| Variable | What it does |
|---|---|
| `GEMINI_API_KEY` | **Required** for all AI features. |
| `GEMINI_MODEL` | Pin a model, e.g. `gemini-3.8-flash`. Default: tries `gemini-3.8-flash`, then `gemini-3.5-flash`, then `gemini-2.5-flash`, and remembers the first one that works. |
| `YOUTUBE_API_KEY` | YouTube Data API v3 key. AI reels then search YouTube for a matching video for every topic. Without it, AI reels use a verified video from the built-in library. |
| `AI_RATE_LIMIT` | AI requests allowed per IP per 10 minutes (default 300). |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Added automatically when you connect Upstash Redis (Storage tab -> Create Database -> Redis). Enables the live "students online" counter in the Dev Portal and a shared rate limit. Redeploy after connecting. |

---

## Troubleshooting

| What you see | Fix |
|---|---|
| Build fails on Vercel | Open the failed deployment -> **Build Logs**. Check `package.json` is at the top level of the repo (not inside a sub-folder). If it is in a sub-folder, set **Root Directory** to that folder. |
| 404 page on the site | Same as above - the repo root must contain `package.json` and `index.html`. |
| Reels show but the bar says "Library reels · retry AI" | The AI isn't reachable. Open `/api/dev/config?test=1` and read `aiTest.error`. Usually the key is missing, wrong, or was added without a **Redeploy**. |
| `aiTest.error` mentions "API key not valid" | Re-copy the key from Google AI Studio into Vercel, then Redeploy. |
| `aiTest.error` mentions quota / 429 / billing | Check billing and quota for the key's Google Cloud project. |
| `aiTest.error` mentions a model "not found" | Set `GEMINI_MODEL` to a model listed at https://ai.google.dev/gemini-api/docs/models and Redeploy. |
| A video says "unavailable" | The uploader removed it. Replace its `youtubeId` in `api/_lib/reelsLibrary.ts`. |
| Want to see server errors | Vercel project -> **Logs** tab (filter by `/api/`). |

---

## How the app works

- **Reels feed** - `src/components/ReelPlayer.tsx` shows verified library reels
  instantly (so the feed is never empty), then asks `/api/reels/generate` for
  fresh AI reels and slots them in. Every AI video ID is checked with YouTube
  (it must exist, allow embedding and match the topic) or replaced by a verified one.
- **Ask AI doubt solver** - `src/components/DoubtSolver.tsx` -> `api/doubts/ask.ts`.
- **Rapid Quiz / Formula Spot / Study plan / Fact check** - `api/quiz`, `api/formula`,
  `api/studyplan`, `api/sources`. Each falls back to curated content if the AI fails,
  is slow (time limits on every call), or returns bad data.
- **Daily streak** - `src/utils/streak.ts`. A day counts when the student watches
  a reel, answers a question, attempts a formula or gets an AI answer. Studying
  the next day adds 1. Missing a full day resets it. Uses the phone's local date.
- **Data storage** - progress is saved in the browser on each device (localStorage).
  There are no accounts, so the leaderboard is local to the device.
- **Dev Portal** - passcode-protected panel (codes in `src/components/DevPortalModal.tsx`;
  change them before a school pilot). Shows AI status, a "Test AI connection"
  button and the live online count.

## Running locally (optional, needs Node.js 22)

```bash
npm install
npm run dev        # frontend only; AI routes fall back to library content
npx vercel dev     # frontend + API routes (needs `vercel login` and a .env.local)
npm run typecheck
npm run build
```
