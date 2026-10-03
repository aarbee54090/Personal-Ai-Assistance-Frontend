// Settings for app.js. This file is what the deployed site (Vercel) serves:
// no API address, so app.js calls /api on its own domain, which vercel.json
// forwards to the backend. Locally, server.js answers /config.js itself,
// with API_URL from .env.
window.APP_CONFIG = window.APP_CONFIG || {};
