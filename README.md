# Personal AI Assistant — Frontend

Static chat interface for the personal AI assistant backend, running on
its **own port**, separate from the backend API.

## Structure

```
index.html   Page structure: sidebar (Today, Tasks, Chat, Notes + "More"),
             phone bottom bar, pages, modals
styles.css   Dark theme, violet accent, one design system for every page
app.js       Core logic: routing, Today (one task at a time + its timer),
             tasks, records, calendar, chat, voice, news, notes, finance
gts.js       Business pages: Leads (+ lead research), Content and the
             business profile. Loaded after app.js and uses its helpers;
             app.js starts up on DOMContentLoaded so these pages exist
             before a #leads/#content URL is opened.
server.js    Minimal static file server (just serves the files above)
```

## Navigation

Today (the default), Tasks, Chat and Notes are the main pages. Calendar,
Records, Finance, Intelligence, Leads, Content and Settings sit under
**More** -- a fold-out in the sidebar on wide screens; on phones and tablets
(860px and narrower) the main pages move to a bottom bar and More opens a
drawer. Every page keeps its own URL (`#tasks`, `#records`, ...).

## Tasks and the timer

- **Today** answers what to do now, next, and what's done: the date and
  daily progress, a **quick add** (title + Enter; Daily = due today, Weekly =
  free time; "Options" opens the full form), the **Now** card -- the first
  task in today's line, with **Start**, **Complete** and **Postpone** (later
  today / tomorrow) -- then **Up next**, **Free time** (folded while daily
  tasks remain), **Postponed** and **Done today** (folded). Every row can be
  completed, timed or postponed in place. The running task comes first, then
  daily tasks, then weekly (free-time) ones.
- The task form asks for a title and a type; repeats, another day and notes
  are under **Schedule & notes**.
- **Daily** tasks are due on their day (one date, every day, or chosen
  weekdays). One not finished on its day stays on Today with a "missed N
  days" count until it's done. **Weekly** tasks are free-time work.
- Every task has a **timer**; one runs at a time, and it keeps running across
  pages (the pill in the top bar). Stopping it, completing or postponing the
  task records the session on the **Records** page, where a session left
  running by mistake can be corrected or deleted.
- **Tasks** lists everything (Open / Daily / Weekly / Done) with a timer
  button on each; **Calendar** shows the daily tasks on each day.

## Voice input/output

Click the 🎤 button once — it records until you stop talking (auto-detects
~1.5s of silence, no need to click again), transcribes via the backend's
`/api/voice/transcribe` (Groq Whisper), sends the text through the normal
message pipeline, and speaks the reply back.

Text-to-speech runs **entirely in your browser** via
[`kokoro-js`](https://www.npmjs.com/package/kokoro-js) — no server, no
Docker, no separate deployment. The first time you use voice, it downloads
a ~86MB model (quantized) via WebAssembly; your browser caches it after
that, so it's instant on later visits. This preloads automatically when
the page loads, so it's usually ready before you need it.

## Setup

This must run **alongside** the backend, as two separate processes on two
separate ports.

```bash
cp .env.example .env   # optional, defaults to port 5173
npm install
npm run dev
```

Open **http://localhost:5173**.

Make sure the backend is also running (default `http://localhost:3000`).

**Backend address: one place, `API_URL` in `.env`** -- e.g.
`API_URL=http://localhost:3000/api` or `API_URL=https://your-service.onrender.com/api`.
The page always calls `/api` on its own server, and `server.js` forwards it
to `API_URL`, so the login cookie works with a local or a deployed backend.
`.env` is re-read when it changes (no restart), and the terminal says whether
the address really is this app's backend.

**Deployed (Vercel):** `server.js` doesn't run there; Vercel forwards `/api`
per `vercel.json`. When an `https` `API_URL` passes that check, `server.js`
writes it into `vercel.json` for you -- commit and redeploy the frontend to
use it live. A local address is never copied there.

## No login required

The app opens directly into the workspace. No email, password, account
creation, or login cookie is required. The frontend checks `GET /api/health`
and waits for the backend to wake if it is temporarily unavailable.

This is an unauthenticated local-use setup. If the backend is publicly
accessible, anyone who can reach it may be able to access or modify the data.
Keep it local and do not expose it to the internet with private data.

## Why two servers instead of one

The backend serves a plain REST API with CORS enabled (`cors()` in
`app.js`), so any frontend — this one, a future React rewrite, a mobile
app — can talk to it from a different origin. Keeping them as separate
processes also means you can restart/redeploy either one independently.
