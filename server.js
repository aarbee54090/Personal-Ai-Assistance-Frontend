// Minimal static file server for the frontend, on its own port, separate
// from the backend API. Run this and the backend as two separate
// processes: `npm run dev` in each folder.

require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5173;
const API_URL = (process.env.API_URL || '').trim();

// The page can't read .env, so the backend address from it (API_URL) is
// handed over as a script that runs before app.js. Answered here, ahead of
// the static config.js (the deployed site's copy, with no address).
app.get('/config.js', (req, res) => {
  res.type('application/javascript').set('Cache-Control', 'no-store');
  res.send(`window.APP_CONFIG = ${JSON.stringify({ apiUrl: API_URL })};\n`);
});

app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
  console.log(`Frontend running on http://localhost:${PORT}`);
  console.log(`Backend API: ${API_URL || 'automatic (<this host>:3000/api)'}`);
});
