// Frontend server: the static files, plus the page's /api calls forwarded to
// the one backend named by API_URL in .env. The browser only ever talks to
// this server, so the login cookie stays first-party whichever backend that
// is -- the same way vercel.json forwards /api on the deployed site.
// Run it next to the backend: `npm run dev` in each folder.

const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const dotenv = require('dotenv');
const express = require('express');

const ENV_FILE = path.join(__dirname, '.env');
const VERCEL_FILE = path.join(__dirname, 'vercel.json');
// Set in the shell, API_URL wins over .env (as dotenv itself does).
const SHELL_API_URL = process.env.API_URL;
dotenv.config({ path: ENV_FILE });
const PORT = process.env.PORT || 5173;

// "https://x.onrender.com/api"; a bare address gets /api added. null if unset
// or not an http(s) address.
function normalizeApiUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  return `${url.origin}${url.pathname.replace(/\/+$/, '') || '/api'}`;
}

// The backend's /health, which the page's /wake redirects to (see below).
function wakeUrl(apiUrl) {
  return `${new URL(apiUrl).origin}/health`;
}

// The deployed site can't read .env -- Vercel forwards /api itself, per
// vercel.json -- so a working https API_URL is copied there, and into its
// /wake redirect. A local one never is: it would break the deployed site.
function syncVercel(apiUrl) {
  if (!apiUrl.startsWith('https://')) return;
  try {
    const config = JSON.parse(fs.readFileSync(VERCEL_FILE, 'utf8'));
    const rule = (config.rewrites || []).find((r) => r.source === '/api/:path*');
    const wake = (config.redirects || []).find((r) => r.source === '/wake');
    const destination = `${apiUrl}/:path*`;
    if (!rule || (rule.destination === destination && (!wake || wake.destination === wakeUrl(apiUrl)))) return;
    rule.destination = destination;
    if (wake) wake.destination = wakeUrl(apiUrl);
    fs.writeFileSync(VERCEL_FILE, `${JSON.stringify(config, null, 2)}\n`);
    console.log(`vercel.json now forwards /api to ${apiUrl} -- redeploy the frontend so the live site uses it.`);
  } catch (err) {
    console.warn(`Couldn't update vercel.json: ${err.message}`);
  }
}

// Says in this terminal whether API_URL really is this app's backend: that
// answers /auth/me with 401 (signed out), never 404. Only a backend that
// passes is copied into vercel.json.
async function checkBackend(apiUrl) {
  try {
    const res = await fetch(`${apiUrl}/auth/me`, { signal: AbortSignal.timeout(60000) });
    if (res.status === 401 || res.status === 200) {
      console.log(`Backend OK: ${apiUrl}`);
      syncVercel(apiUrl);
    } else {
      console.warn(
        `${apiUrl} doesn't look like this app's backend (GET /auth/me answered ${res.status}). ` +
          'It is an older deploy, or a service built from another repo -- on Render, check the repository ' +
          'and branch it deploys. Or fix API_URL in .env. vercel.json is left as it is.'
      );
    }
  } catch (err) {
    console.warn(`Can't reach the backend at ${apiUrl} (${(err.cause && err.cause.code) || err.name}). Is it running?`);
  }
}

// .env is read again whenever it changes, so a new API_URL applies from the
// next request -- no restart. Each read also checks the backend (above).
let envState = { mtimeMs: null, apiUrl: null };
function currentApiUrl() {
  if (SHELL_API_URL !== undefined) return normalizeApiUrl(SHELL_API_URL);
  let mtimeMs = 0;
  try {
    mtimeMs = fs.statSync(ENV_FILE).mtimeMs;
  } catch {
    // no .env
  }
  if (mtimeMs !== envState.mtimeMs) {
    let raw = '';
    try {
      raw = dotenv.parse(fs.readFileSync(ENV_FILE)).API_URL || '';
    } catch {
      // no .env
    }
    const apiUrl = normalizeApiUrl(raw);
    if (envState.mtimeMs !== null && apiUrl !== envState.apiUrl) console.log(`.env changed -- backend API is now ${apiUrl || '(not set)'}`);
    if (raw.trim() && !apiUrl) console.warn(`API_URL in .env isn't an http(s) address: ${raw}`);
    envState = { mtimeMs, apiUrl };
    if (apiUrl) checkBackend(apiUrl);
  }
  return envState.apiUrl;
}

const app = express();
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const HOP_BY_HOP = ['connection', 'keep-alive', 'proxy-connection', 'transfer-encoding', 'upgrade'];

app.use('/api', (req, res) => {
  const apiUrl = currentApiUrl();
  if (!apiUrl) {
    return res.status(503).json({ error: 'No backend set: add API_URL to frontend/.env, e.g. API_URL=http://localhost:3000/api' });
  }
  // The backend refuses changes sent from other sites by checking Origin,
  // but this page's origin is one it doesn't know. So the same check is made
  // here, and the header isn't passed on.
  const origin = req.headers.origin;
  if (!SAFE_METHODS.has(req.method) && origin && origin !== `${req.protocol}://${req.headers.host}`) {
    return res.status(403).json({ error: 'Requests from this site are not allowed.' });
  }

  const target = new URL(apiUrl + req.url);
  const headers = { ...req.headers };
  for (const name of ['host', 'origin', ...HOP_BY_HOP]) delete headers[name];
  const client = target.protocol === 'https:' ? https : http;
  const upstream = client.request(target, { method: req.method, headers }, (backendRes) => {
    const out = { ...backendRes.headers };
    for (const name of HOP_BY_HOP) delete out[name];
    res.writeHead(backendRes.statusCode, out);
    backendRes.pipe(res);
  });
  upstream.on('error', (err) => {
    if (res.headersSent) return res.destroy();
    res.status(502).json({ error: `Can't reach the backend at ${apiUrl} (${err.code || err.message}). Is it running?` });
  });
  res.on('close', () => upstream.destroy());
  req.pipe(upstream);
});

// Sends the browser straight to the backend, to wake a sleeping Render
// instance -- requests forwarded by a proxy don't always wake it. Same as the
// /wake redirect in vercel.json.
app.get('/wake', (req, res) => {
  const apiUrl = currentApiUrl();
  if (!apiUrl) return res.status(204).end();
  res.redirect(307, wakeUrl(apiUrl));
});

app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`Frontend running on http://localhost:${PORT}`);
  const apiUrl = currentApiUrl();
  const source = SHELL_API_URL !== undefined ? 'the environment' : '.env';
  console.log(apiUrl ? `Backend API (from ${source}): ${apiUrl}` : 'No backend set: add API_URL to frontend/.env');
});
