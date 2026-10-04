// Backend URL: always /api on this site. Locally, server.js forwards it to
// API_URL in frontend/.env; deployed, vercel.json forwards it (server.js
// copies a working https API_URL there). The browser only ever talks to one
// site, so the login cookie stays first-party whichever backend it is.
const API = '/api';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

// Every backend call goes through here: it sends the login cookie, and a 401
// (signed out, or the session expired) brings up the sign-in screen.
async function apiFetch(url, options = {}) {
  const res = await window.fetch(url, { ...options, credentials: 'include' });
  if (res.status === 401) showLoginScreen();
  return res;
}

// ---------- Icons (inline SVG, Feather-style, no external dependency) ----------

const ICONS = {
  home: '<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="15.8" y2="15.8"/>',
  mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  bolt: '<polygon points="12 2 4 13 11 13 10 22 20 10 13 10 12 2"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="0.6" fill="currentColor" stroke="none"/>',
  note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
  wallet: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h2"/><path d="M2 10h20"/><path d="M6 6V4.5A1.5 1.5 0 0 1 7.5 3H18"/>',
  arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
  arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
  landmark: '<line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  trendingUp: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  thumbsUp: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
  thumbsDown: '<path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>',
  ban: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
  bellOff: '<path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><line x1="1" y1="1" x2="23" y2="23"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><line x1="18" y1="14" x2="10" y2="14"/><line x1="15" y1="18" x2="10" y2="18"/><rect x="10" y="6" width="8" height="4"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><polyline points="21 3 21 8 16 8"/>',
  pin: '<line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24z"/>',
  more: '<circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/><circle cx="5" cy="12" r="1" fill="currentColor"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  play: '<polygon points="7 4 20 12 7 20 7 4"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 21 2"/><path d="m16 7 3 3"/><path d="m19 4 2 2"/>',
  circle: '<circle cx="12" cy="12" r="8"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
  forward: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
  coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>',
  history: '<path d="M3 12a9 9 0 1 0 2.64-6.36L3 8"/><polyline points="3 3 3 8 8 8"/><polyline points="12 7 12 12 15 14"/>',
};

// Prepends rather than replaces, so buttons keep their text labels.
function renderIcons(root) {
  (root || document).querySelectorAll('[data-icon]').forEach((el) => {
    const name = el.dataset.icon;
    if (!name || !ICONS[name] || el.dataset.iconRendered) return;
    el.insertAdjacentHTML(
      'afterbegin',
      // Decorative: every icon sits next to visible text or inside a control
      // that has its own aria-label.
      `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`
    );
    el.dataset.iconRendered = '1';
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// "14:05", on the app's clock (the same timezone records are grouped by).
function fmtBlockTime(iso) {
  const options = { hour: '2-digit', minute: '2-digit', hour12: false };
  try {
    return new Date(iso).toLocaleTimeString('en-US', appTimezone ? { ...options, timeZone: appTimezone } : options);
  } catch {
    return new Date(iso).toLocaleTimeString('en-US', options);
  }
}

// fetch() only rejects on network failure, not on 4xx/5xx -- without this,
// a failed save would still show a "saved" toast.
// The server's own explanation (e.g. "Pick a time in the future…") rides
// along as err.serverError, for the places that can show it.
async function apiSend(url, method, body) {
  const res = await apiFetch(url, { method, headers: JSON_HEADERS, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    const err = new Error(`${method} ${url} failed with ${res.status}`);
    err.serverError = res.status < 500 ? await res.json().then((d) => d && d.error).catch(() => null) : null;
    throw err;
  }
  return res.json();
}

// ---------- Toast ----------

function showToast(message, variant) {
  const stack = document.getElementById('toastStack');
  const el = document.createElement('div');
  el.className = 'toast' + (variant === 'danger' ? ' toast-danger' : '');
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ---------- Confirm dialog (reused for every delete in the app) ----------

function confirmDialog(title, message, okLabel) {
  return new Promise((resolve) => {
    const backdrop = document.getElementById('confirmModalBackdrop');
    const okBtn = document.getElementById('confirmOkBtn');
    const cancelBtn = document.getElementById('confirmCancelBtn');
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    okBtn.textContent = okLabel || 'Delete';
    backdrop.classList.remove('hidden');

    function cleanup(result) {
      backdrop.classList.add('hidden');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      resolve(result);
    }
    function onOk() { cleanup(true); }
    function onCancel() { cleanup(false); }
    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
  });
}

function emptyStateHtml({ icon, title, message, actionLabel, actionId }) {
  return `
    <div class="empty-state">
      <div class="empty-state-icon" data-icon="${icon}"></div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
      ${actionLabel ? `<button class="btn btn-primary" id="${actionId}"><span class="btn-label">${escapeHtml(actionLabel)}</span></button>` : ''}
    </div>
  `;
}

// ---------- Accessibility plumbing ----------
// State that is shown with CSS classes (.active, .on, .open) is mirrored to
// the matching ARIA attribute here, in one place, so every existing
// classList.toggle() call also updates what screen readers announce.

function syncA11yState(el) {
  if (!(el instanceof Element)) return;
  if (el.classList.contains('toggle')) el.setAttribute('aria-checked', String(el.classList.contains('on')));
  if (el.classList.contains('filter-tab') || el.classList.contains('weekday-chip')) {
    el.setAttribute('aria-pressed', String(el.classList.contains('active')));
  }
  if (el.classList.contains('nav-item')) {
    if (el.classList.contains('active')) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  }
  if (el.id === 'micBtn') el.setAttribute('aria-pressed', String(el.classList.contains('active')));
  if (el.classList.contains('more-menu')) {
    const trigger = el.parentElement && el.parentElement.querySelector('.more-btn');
    if (trigger) trigger.setAttribute('aria-expanded', String(el.classList.contains('open')));
  }
}
const A11Y_SELECTOR = '.toggle, .filter-tab, .weekday-chip, .nav-item, #micBtn, .more-menu';
new MutationObserver((mutations) => {
  for (const m of mutations) {
    if (m.type === 'attributes') syncA11yState(m.target);
    else m.addedNodes.forEach((n) => {
      if (!(n instanceof Element)) return;
      if (n.matches(A11Y_SELECTOR)) syncA11yState(n);
      n.querySelectorAll(A11Y_SELECTOR).forEach(syncA11yState);
    });
  }
}).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
document.querySelectorAll(A11Y_SELECTOR).forEach(syncA11yState);

// Non-button elements given role="button" (card titles etc.) respond to
// Enter/Space like real buttons.
document.addEventListener('keydown', (e) => {
  const el = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && el instanceof Element && el.getAttribute('role') === 'button' && el.tagName !== 'BUTTON') {
    e.preventDefault();
    el.click();
  }
});

// Dialogs: focus moves into a dialog when it opens and back to whatever
// opened it when it closes; Tab stays inside; Escape presses its close/cancel
// button ([data-dismiss]). Works for every .modal-backdrop, since they all
// open/close by toggling the `hidden` class.
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const dialogOpeners = new Map();
function openDialogs() {
  return [...document.querySelectorAll('.modal-backdrop:not(.hidden)')];
}
new MutationObserver((mutations) => {
  for (const m of mutations) {
    const backdrop = m.target;
    if (!backdrop.classList.contains('modal-backdrop')) continue;
    const isOpen = !backdrop.classList.contains('hidden');
    if (isOpen && !dialogOpeners.has(backdrop)) {
      dialogOpeners.set(backdrop, document.activeElement);
      requestAnimationFrame(() => {
        const field = backdrop.querySelector('.modal-body input:not([type="hidden"]), .modal-body textarea, .modal-body select');
        const target = backdrop.id === 'confirmModalBackdrop' ? backdrop.querySelector('#confirmCancelBtn') : field || backdrop.querySelector(FOCUSABLE);
        if (target) target.focus({ preventScroll: true });
      });
    } else if (!isOpen && dialogOpeners.has(backdrop)) {
      const opener = dialogOpeners.get(backdrop);
      dialogOpeners.delete(backdrop);
      backdrop.querySelectorAll('[aria-invalid="true"]').forEach(clearFieldError);
      if (opener && document.contains(opener) && opener.offsetParent !== null) opener.focus({ preventScroll: true });
    }
  }
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });

document.addEventListener('keydown', (e) => {
  const dialogs = openDialogs();
  const top = dialogs[dialogs.length - 1];
  if (e.key === 'Escape') {
    if (top) {
      const dismiss = top.querySelector('[data-dismiss]');
      if (dismiss) { e.preventDefault(); dismiss.click(); }
    } else if (sidebar.classList.contains('open')) {
      closeDrawer();
    } else {
      closeAllMenus();
    }
    return;
  }
  if (e.key === 'Tab' && top) {
    const items = [...top.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (!top.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// Inline form errors: the message sits under its field, is linked with
// aria-describedby, and focus moves to the field so it's obvious what to fix.
function setFieldError(input, message) {
  const field = input.closest('.field') || input.parentElement;
  let el = field.querySelector('.field-error');
  if (!el) {
    el = document.createElement('div');
    el.className = 'field-error';
    el.id = `${input.id}-error`;
    el.setAttribute('role', 'alert');
    field.appendChild(el);
  }
  el.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', el.id);
  input.focus();
  input.addEventListener('input', () => clearFieldError(input), { once: true });
}
function clearFieldError(input) {
  const field = input.closest('.field') || input.parentElement;
  const el = field && field.querySelector('.field-error');
  if (el) el.textContent = '';
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');
}

// Disables a button while its async action runs, so a double-click can't
// save twice, and tells assistive tech it's busy.
async function withBusy(button, action) {
  if (button.disabled) return;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try {
    await action();
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
}

// ---------- Session management ----------
// A "session" is just a client-generated id stamped on every message/reply.
// A new one starts automatically after 4 hours of inactivity, or manually
// via "New chat". Browsing past sessions (Settings) and clicking one
// re-opens it as the active session.

const SESSION_TIMEOUT_MS = 4 * 60 * 60 * 1000;

function getOrCreateSessionId() {
  const stored = localStorage.getItem('sessionId');
  const lastActivity = Number(localStorage.getItem('lastActivity') || 0);
  const expired = !stored || Date.now() - lastActivity > SESSION_TIMEOUT_MS;
  if (expired) {
    const fresh = crypto.randomUUID();
    localStorage.setItem('sessionId', fresh);
    localStorage.setItem('lastActivity', String(Date.now()));
    return fresh;
  }
  return stored;
}
function touchActivity() {
  localStorage.setItem('lastActivity', String(Date.now()));
}
let currentSessionId = getOrCreateSessionId();

function switchToSession(sessionId) {
  currentSessionId = sessionId;
  localStorage.setItem('sessionId', sessionId);
  touchActivity();
  renderedIds.clear();
  feedEl.innerHTML = '';
  refreshFeed();
}

// ---------- Router ----------

const PAGES = ['today', 'tasks', 'records', 'calendar', 'chat', 'news', 'notes', 'finance', 'leads', 'content', 'ai', 'settings'];
// Everything not in the main four lives under "More" (index.html).
const SECONDARY_PAGES = ['calendar', 'records', 'finance', 'news', 'leads', 'content', 'ai', 'settings'];
const PAGE_TITLES = {
  today: 'Today',
  tasks: 'Tasks',
  records: 'Records',
  calendar: 'Calendar',
  chat: 'Chat',
  news: 'Intelligence',
  notes: 'Notes',
  finance: 'Finance',
  leads: 'Leads',
  content: 'Content',
  ai: 'AI models',
  settings: 'Settings',
};

// Each page has a URL (#tasks, #finance, ...) so refresh keeps you on the
// same page and the browser's Back button works.
//   push:  add a history entry (false when reacting to Back/Forward or load)
//   focus: move focus to the page title so screen readers announce the new
//          page (only for user-initiated navigation)
function showPage(name, { push = true, focus = false } = {}) {
  const changed = document.getElementById('page-' + name).classList.contains('hidden');
  PAGES.forEach((p) => document.getElementById('page-' + p).classList.toggle('hidden', p !== name));
  document.querySelectorAll('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.page === name));
  // A page under More marks More as where you are, and opens it on arrival.
  const inMore = SECONDARY_PAGES.includes(name);
  bottomMoreBtn.classList.toggle('active', inMore);
  navMoreToggle.classList.toggle('active', inMore);
  if (inMore && changed) setNavMoreOpen(true);
  document.getElementById('pageTitle').textContent = PAGE_TITLES[name];
  document.title = `${PAGE_TITLES[name]} · Sairaa AI`;
  if (push && location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
  if (changed) document.getElementById('main').scrollTop = 0;
  if (focus) document.getElementById('pageTitle').focus({ preventScroll: true });
  closeDrawer();

  // The feed can't be scrolled while its page is hidden, so land on the
  // latest message whenever Chat is opened -- after picking up anything
  // that arrived while it was closed (it's only polled while open).
  if (name === 'chat') {
    requestAnimationFrame(() => scrollToBottom(false));
    refreshFeed();
  }
  if (name === 'today') loadTodayPage();
  if (name === 'tasks') loadTasksPage();
  if (name === 'records') loadRecordsPage();
  if (name === 'leads') loadLeadsPage();
  if (name === 'content') loadContentPage();
  if (name === 'news') loadNewsPage();
  if (name === 'notes') loadNotesPage();
  if (name === 'finance') loadFinancePage();
  if (name === 'calendar') loadCalendarPage();
  if (name === 'settings') loadSettingsPage();
  if (name === 'ai') loadAiStatusPage();
  renderVoiceHud(); // a voice conversation shows in the HUD everywhere but Chat
}
document.querySelectorAll('.nav-item[data-page]').forEach((btn) =>
  btn.addEventListener('click', () => showPage(btn.dataset.page, { focus: true }))
);
function currentPageName() {
  return PAGES.find((p) => !document.getElementById('page-' + p).classList.contains('hidden'));
}
window.addEventListener('popstate', () => {
  const name = location.hash.slice(1);
  showPage(PAGES.includes(name) ? name : 'today', { push: false });
});

// ---------- "More" pages ----------
// Wide screens: a disclosure under the main four in the sidebar, remembered
// between visits. Phones/tablets: the bottom bar's More opens the sidebar as
// a drawer that shows only the secondary pages.

const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const bottomMoreBtn = document.getElementById('bottomMoreBtn');
const navMoreToggle = document.getElementById('navMoreToggle');
const NAV_MORE_KEY = 'navMoreOpen';

function setNavMoreOpen(open, remember = false) {
  document.getElementById('navSecondary').classList.toggle('collapsed', !open);
  navMoreToggle.setAttribute('aria-expanded', String(open));
  if (remember) {
    try {
      localStorage.setItem(NAV_MORE_KEY, open ? 'open' : 'closed');
    } catch {
      /* private mode: it just won't be remembered */
    }
  }
}
navMoreToggle.addEventListener('click', () => {
  setNavMoreOpen(navMoreToggle.getAttribute('aria-expanded') !== 'true', true);
});
try {
  setNavMoreOpen(localStorage.getItem(NAV_MORE_KEY) === 'open');
} catch {
  setNavMoreOpen(false);
}

function openDrawer() {
  sidebar.classList.add('open');
  sidebarBackdrop.classList.add('open');
  bottomMoreBtn.setAttribute('aria-expanded', 'true');
  const list = document.getElementById('navSecondary');
  const target = list.querySelector('.nav-item.active') || list.querySelector('.nav-item');
  if (target) target.focus({ preventScroll: true });
}
function closeDrawer() {
  const wasOpen = sidebar.classList.contains('open');
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
  bottomMoreBtn.setAttribute('aria-expanded', 'false');
  if (wasOpen && sidebar.contains(document.activeElement)) bottomMoreBtn.focus({ preventScroll: true });
}
bottomMoreBtn.addEventListener('click', () => {
  sidebar.classList.contains('open') ? closeDrawer() : openDrawer();
});
sidebarBackdrop.addEventListener('click', closeDrawer);

// ---------- Notifications bell ----------

document.getElementById('notificationsBtn').addEventListener('click', async () => {
  try {
    const items = await apiGet(`${API}/notifications?unreadOnly=true`);
    if (!items.length) {
      showToast('No new notifications.');
      return;
    }
    showToast(`${items.length} unread: ${items[0].title}`);
    await apiSend(`${API}/notifications/read-all`, 'PATCH');
  } catch (err) {
    showToast("Couldn't load notifications — try again.", 'danger');
  }
});

// ================================================================
// TASKS: shared state, live timers, actions
// ================================================================
// Two kinds of task (backend models/Task.js): daily ones are due on their
// day and carry a missed count until they're done; weekly ones are
// free-time work. Every task has a timer. One runs at a time; it pauses
// rather than stops -- a paused task keeps its clock (`sessionSeconds`) and
// Start resumes from there, until it's completed or postponed. The server
// records each stretch when the timer stops.

const WEEKDAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const WEEKDAY_SHORT = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' };
const KIND_LABELS = { daily: 'Daily', weekly: 'Weekly' };

let cachedTasksAll = []; // every task, as GET /tasks describes it
let todayData = null; // GET /tasks/today
let clockSkewMs = 0; // the server's clock minus this browser's
// The server's timezone (Asia/Kathmandu by default), from GET /tasks/today.
// "Today" here must be the server's today, or a task added just after
// midnight lands on the wrong day. Until it's known: this browser's zone.
let appTimezone;

// 'YYYY-MM-DD' of an instant, in the app's timezone.
function localDateString(date = new Date()) {
  try {
    return new Date(date).toLocaleDateString('en-CA', appTimezone ? { timeZone: appTimezone } : undefined);
  } catch {
    return new Date(date).toLocaleDateString('en-CA');
  }
}

function serverNow() {
  return Date.now() + clockSkewMs;
}
function noteServerTime(iso) {
  if (iso) clockSkewMs = new Date(iso).getTime() - Date.now();
}
function elapsedSince(iso) {
  return iso ? Math.max(0, (serverNow() - new Date(iso).getTime()) / 1000) : 0;
}

// "0m" / "40s" / "25m" / "1h 05m"
function fmtSpent(seconds) {
  const s = Math.max(0, Math.round(seconds || 0));
  if (!s) return '0m';
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  return h ? `${h}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`;
}
// "25:13" / "1:05:09"
function fmtClock(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
// "Today" / "Tomorrow" / "Yesterday" / "Fri, Oct 3" for a YYYY-MM-DD day.
function dayLabel(dateStr) {
  if (!dateStr) return '';
  const today = localDateString();
  if (dateStr === today) return 'Today';
  if (dateStr === addDays(today, 1)) return 'Tomorrow';
  if (dateStr === addDays(today, -1)) return 'Yesterday';
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
}

// "Every day" / "Weekdays" / "Mon, Wed" / "Today" / "Free time" / "Every week"
function scheduleText(t) {
  if (t.kind === 'weekly') return t.repeat === 'weekly' ? 'Every week' : 'Free time';
  if (t.repeat === 'everyday') return 'Every day';
  if (t.repeat === 'weekdays') {
    const days = WEEKDAY_ORDER.filter((d) => (t.days || []).includes(d));
    if (days.length === 7) return 'Every day';
    const monToFri = days.length === 5 && !days.includes('saturday') && !days.includes('sunday');
    return monToFri ? 'Weekdays' : days.map((d) => WEEKDAY_SHORT[d]).join(', ');
  }
  return dayLabel(t.date);
}

function missedTagHtml(t) {
  return t.missedDays ? `<span class="tag tag-missed">Missed ${t.missedDays} day${t.missedDays === 1 ? '' : 's'}</span>` : '';
}

// Finished for now: a one-off that's done, a daily repeat done today, a
// weekly repeat done this week.
function isChecked(t) {
  if (t.repeat === 'once') return t.status === 'done';
  return t.kind === 'weekly' ? !!t.doneThisWeek : !!t.doneToday;
}

// Every live timer on screen is an element with data-since (when its
// session started). data-base adds seconds already done before it;
// data-format="spent" shows "25m" instead of a clock.
function tickTimers() {
  document.querySelectorAll('[data-since]').forEach((el) => {
    const secs = Number(el.dataset.base || 0) + elapsedSince(el.dataset.since);
    el.textContent = el.dataset.format === 'spent' ? fmtSpent(secs) : fmtClock(secs);
  });
}
setInterval(tickTimers, 1000);

function liveAttrs(since, base = 0, format = 'clock') {
  return since ? `data-since="${escapeHtml(since)}" data-base="${base}" data-format="${format}"` : '';
}

// The running timer stays visible in the top bar on every page -- or, when
// nothing runs, the one paused last today, frozen where it stopped.
function renderTimerPill() {
  const pill = document.getElementById('timerPill');
  const time = document.getElementById('timerPillTime');
  const running = todayData && todayData.running;
  const task = running || (todayData && todayData.paused);
  pill.classList.toggle('hidden', !task);
  pill.classList.toggle('is-paused', !running && !!task);
  if (!task) {
    delete time.dataset.since;
    return;
  }
  if (running) {
    time.dataset.since = running.timerStartedAt;
    time.dataset.base = running.sessionSeconds || 0;
  } else {
    delete time.dataset.since;
    time.textContent = fmtClock(task.sessionSeconds);
  }
  document.getElementById('timerPillTitle').textContent = task.title;
  pill.setAttribute('aria-label', `Timer ${running ? 'running' : `paused at ${fmtClock(task.sessionSeconds)}`} on ${task.title}. Open Today.`);
  tickTimers();
}
document.getElementById('timerPill').addEventListener('click', () => showPage('today', { focus: true }));

function postponeToast({ task, day }) {
  if (!day) return "Moved to the back of today's line.";
  if (task.kind === 'daily' && task.repeat !== 'once') return `Off until ${dayLabel(day).toLowerCase()} — today still counts as missed.`;
  return `Postponed to ${dayLabel(day).toLowerCase()}.`;
}
const ACTION_TOASTS = {
  start: (r) => {
    // Two starts at the same moment: the server keeps the later one running.
    if (!r.task.timerStartedAt) return 'Another timer started at the same moment — that one is running.';
    const started = r.resumed ? `Resumed from ${fmtClock(r.task.sessionSeconds)}.` : 'Timer started.';
    return r.stopped.length ? `${started} Paused "${r.stopped[0].title}".` : started;
  },
  pause: (r) => (r.log ? `Paused at ${fmtClock(r.task.sessionSeconds)}.` : 'Timer paused.'),
  complete: (r) => (r.log && r.log.seconds ? `Done — ${fmtSpent(r.log.seconds)} recorded.` : 'Done.'),
  reopen: () => 'Reopened.',
  postpone: postponeToast,
};

// start / pause / complete / reopen / postpone, from any page.
async function taskAction(id, action, body) {
  try {
    const result = await apiSend(`${API}/tasks/${id}/${action}`, 'POST', body || {});
    showToast(ACTION_TOASTS[action](result));
    await refreshAllTaskViews();
    return result;
  } catch (err) {
    showToast(err.serverError || "Couldn't update that task — try again.", 'danger');
    return null;
  }
}

// Any task change can move Today, the Tasks list, the records and the
// calendar at once -- reload what could be affected rather than tracking
// exactly which page needs which refresh.
async function refreshAllTaskViews() {
  const page = currentPageName();
  await Promise.all([
    loadTodayPage(),
    loadTasksPage(),
    page === 'records' ? loadRecordsPage() : null,
    page === 'calendar' ? loadCalendarPage() : null,
  ]);
}

// Opens the edit modal from just an id (calendar, records, chat links).
async function openTaskModalById(id) {
  let task = cachedTasksAll.find((t) => t._id === id);
  if (!task) {
    try {
      task = await apiGet(`${API}/tasks/${id}`);
    } catch (err) {
      showToast("Couldn't load that task — it may have been deleted.", 'danger');
      return;
    }
  }
  openTaskModal(task);
}

function closeAllMenus() {
  document.querySelectorAll('.more-menu.open').forEach((m) => {
    const hadFocus = m.contains(document.activeElement);
    m.classList.remove('open');
    const trigger = m.parentElement && m.parentElement.querySelector('[aria-haspopup]');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    // Escape from inside the menu: focus goes back to what opened it.
    if (hadFocus && trigger) trigger.focus({ preventScroll: true });
  });
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.timeline-actions, .focus-postpone')) closeAllMenus();
});

// Opens a small menu (postpone: Later today / Tomorrow) from its trigger;
// picking an item closes it and calls onPick with the item's data-until.
function wireMenu(trigger, menu, onPick) {
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasOpen = menu.classList.contains('open');
    closeAllMenus();
    if (wasOpen) return;
    menu.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    menu.querySelector('button').focus();
  });
  menu.querySelectorAll('[data-until]').forEach((btn) =>
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllMenus();
      onPick(btn.dataset.until);
    })
  );
}

// "Back tomorrow" / "Back Fri, Oct 9" for a task postponed to a later day.
function postponedText(t) {
  if (!t.postponedUntil) return 'Postponed';
  const label = dayLabel(localDateString(t.postponedUntil));
  return label === 'Tomorrow' ? 'Back tomorrow' : `Back ${label}`;
}

// One task as a row: done check, title (opens the editor), schedule and
// state tags, time spent and the timer button. With `postpone`, a task
// that's due today also gets a postpone menu (others keep the column
// empty, so rows line up). Used by Today and the Tasks page.
function buildTaskRow(t, { label = '', postpone = false } = {}) {
  const checked = isChecked(t);
  const running = !!t.timerStartedAt;
  const paused = !running && !!t.paused;
  const open = t.status === 'pending';
  const title = escapeHtml(t.title);
  const timerLabel = running ? 'Pause' : paused ? 'Resume' : 'Start';
  const badges = [
    label ? `<span class="tag tag-next">${escapeHtml(label)}</span>` : '',
    paused ? `<span class="tag tag-paused">Paused at ${fmtClock(t.sessionSeconds)}</span>` : '',
    missedTagHtml(t),
    t.postponed && !running ? `<span class="tag tag-muted">${escapeHtml(postponedText(t))}</span>` : '',
    t.status === 'skipped' ? '<span class="tag tag-muted">Skipped</span>' : '',
    t.repeat !== 'once' && t.doneToday ? '<span class="tag tag-done">Done today</span>' : '',
    t.kind === 'weekly' && t.repeat === 'weekly' && t.doneThisWeek && !t.doneToday ? '<span class="tag tag-done">Done this week</span>' : '',
  ].join('');
  const canPostpone = postpone && open && !checked && t.dueToday && !t.postponed;

  const row = document.createElement('div');
  row.className = `task-card${running ? ' is-running' : ''}${paused ? ' is-paused' : ''}${checked ? ' is-done' : ''}`;
  row.innerHTML = `
    <button type="button" class="task-check${checked ? ' done' : ''}" role="checkbox" aria-checked="${checked}" aria-label="Done: ${title}" ${checked ? 'data-icon="check"' : ''}></button>
    <div class="task-card-body">
      <div class="task-card-title${checked ? ' done-text' : ''}" role="button" tabindex="0" aria-label="Edit task: ${title}">${title}</div>
      <div class="task-card-meta">
        <span class="tag tag-kind-${t.kind}">${KIND_LABELS[t.kind]}</span>
        <span>${escapeHtml(scheduleText(t))}</span>
        ${badges}
      </div>
    </div>
    <span class="task-card-time" title="Total time on this task" ${liveAttrs(running && t.timerStartedAt, t.totalSeconds, 'spent')}>${t.totalSeconds || running ? fmtSpent(t.totalSeconds + t.runningSeconds) : ''}</span>
    ${open
      ? `<button type="button" class="timer-btn${running ? ' running' : ''}${paused ? ' paused' : ''}" data-icon="${running ? 'pause' : 'play'}" title="${timerLabel} timer" aria-label="${timerLabel} timer: ${title}"></button>`
      : '<span class="timer-btn-spacer"></span>'}
    ${canPostpone
      ? `<div class="timeline-actions">
          <button type="button" class="more-btn row-postpone" data-icon="forward" title="Postpone" aria-label="Postpone: ${title}" aria-haspopup="true" aria-expanded="false"></button>
          <div class="more-menu"><button type="button" data-until="later">Later today</button><button type="button" data-until="tomorrow">Tomorrow</button></div>
        </div>`
      : postpone ? '<span class="row-menu-spacer"></span>' : ''}
  `;
  row.addEventListener('click', (e) => {
    if (e.target.closest('.task-check, .timer-btn, .timeline-actions')) return;
    openTaskModal(t);
  });
  row.querySelector('.task-check').addEventListener('click', (e) =>
    withBusy(e.currentTarget, () => taskAction(t._id, checked ? 'reopen' : 'complete'))
  );
  const timerBtn = row.querySelector('.timer-btn');
  if (timerBtn) timerBtn.addEventListener('click', (e) => withBusy(e.currentTarget, () => taskAction(t._id, running ? 'pause' : 'start')));
  const menuBtn = row.querySelector('.row-postpone');
  if (menuBtn) wireMenu(menuBtn, menuBtn.nextElementSibling, (until) => withBusy(menuBtn, () => taskAction(t._id, 'postpone', { until })));
  renderIcons(row);
  return row;
}

// ================================================================
// TODAY -- what to do now, what's next, what's done
// ================================================================
// One request (GET /tasks/today) feeds the page. The first task in today's
// line is "Now"; the rest are "Up next" (daily) and "Free time" (weekly),
// then what's postponed and what's already done today.

let todayLoadSeq = 0; // the newest request wins: a slow reply can't overwrite a newer one
let todaySignature = ''; // unchanged data isn't re-rendered, so open menus and focus survive the poll
const todaySections = { freeTime: null, done: false }; // folded or open; null = decide automatically
const LONG_RUN_SECONDS = 8 * 60 * 60;

function renderTodayHeader() {
  document.getElementById('todayDate').textContent = new Date(serverNow()).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    ...(appTimezone ? { timeZone: appTimezone } : {}),
  });
}

function setTodayStatus(text) {
  const el = document.getElementById('todayStatus');
  el.textContent = text;
  el.classList.toggle('hidden', !text);
}

// What the page shows, minus the clocks that tick by themselves.
function signatureOf(data) {
  const volatile = new Set(['serverTime', 'runningSeconds', 'trackedSecondsToday']);
  const longRun = !!(data.running && data.running.runningSeconds >= LONG_RUN_SECONDS);
  return JSON.stringify(data, (key, value) => (volatile.has(key) ? undefined : value)) + longRun;
}

async function loadTodayPage() {
  const seq = ++todayLoadSeq;
  let data;
  try {
    data = await apiGet(`${API}/tasks/today`);
  } catch (err) {
    if (seq !== todayLoadSeq) return;
    if (todayData) {
      // Keep what's on screen rather than blanking the page over a blip.
      setTodayStatus("Couldn't refresh just now — showing what was last loaded.");
    } else {
      const card = document.getElementById('focusCard');
      card.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load today", message: 'Check your connection (and that the backend is running), then refresh.' });
      renderIcons(card);
    }
    return;
  }
  if (seq !== todayLoadSeq) return;
  setTodayStatus('');
  todayData = data;
  if (data.timezone) appTimezone = data.timezone;
  noteServerTime(data.serverTime);
  renderTimerPill();
  const signature = signatureOf(data);
  if (signature === todaySignature) {
    refocusFocusCard = false;
    return;
  }
  todaySignature = signature;
  renderTodayHeader();
  renderTodayProgress(data);
  renderFocusCard(data);
  renderTodayLists(data);
}

// "2 of 5 daily done · 1h 20m tracked · 1 overdue", and a bar for the first part.
function renderTodayProgress({ stats, running }) {
  const { dailyDone, dailyTotal } = stats;
  const bar = document.getElementById('todayProgress');
  bar.classList.toggle('hidden', !dailyTotal);
  bar.setAttribute('aria-valuemax', String(dailyTotal));
  bar.setAttribute('aria-valuenow', String(dailyDone));
  bar.setAttribute('aria-valuetext', `${dailyDone} of ${dailyTotal} daily tasks done`);
  document.getElementById('todayProgressFill').style.width = `${dailyTotal ? Math.round((dailyDone / dailyTotal) * 100) : 0}%`;

  const base = stats.trackedSecondsToday - (running ? running.runningSeconds : 0);
  const parts = [
    dailyTotal ? `<strong>${dailyDone} of ${dailyTotal}</strong> daily done` : 'No daily tasks today',
    `<span ${liveAttrs(running && running.timerStartedAt, base, 'spent')}>${fmtSpent(stats.trackedSecondsToday)}</span> tracked`,
  ];
  if (stats.missedTasks) parts.push(`<span class="behind">${stats.missedTasks} overdue</span>`);
  document.getElementById('todayProgressText').innerHTML = parts.join(' · ');
}

function focusEmptyHtml(stats) {
  const add = { actionLabel: 'Add a task', actionId: 'focusEmptyAddBtn' };
  if (stats.postponed) {
    return emptyStateHtml({
      icon: 'forward',
      title: 'Nothing left right now',
      message: `${stats.postponed} task${stats.postponed === 1 ? ' is' : 's are'} postponed — they're listed below.`,
      ...add,
    });
  }
  if (stats.dailyTotal) {
    return emptyStateHtml({
      icon: 'checkCircle',
      title: "You're done for today",
      message: `All ${stats.dailyTotal} daily task${stats.dailyTotal === 1 ? '' : 's'} done · ${fmtSpent(stats.trackedSecondsToday)} tracked.`,
      ...add,
    });
  }
  return emptyStateHtml({
    icon: 'check',
    title: 'Nothing on today',
    message: 'Add a daily task for today, or a weekly one for your free time.',
    ...add,
  });
}

// Set when a Now-card button is used, so the rebuilt card gets focus back.
let refocusFocusCard = false;

// "Now": the first task in today's line, with its timer and what to do next.
function renderFocusCard(data) {
  const card = document.getElementById('focusCard');
  const task = data.queue[0];
  const restoreFocus = refocusFocusCard;
  refocusFocusCard = false;
  card.classList.toggle('is-running', !!(task && task.timerStartedAt));
  card.classList.toggle('is-paused', !!(task && !task.timerStartedAt && task.paused));
  if (!task) {
    card.innerHTML = focusEmptyHtml(data.stats);
    renderIcons(card);
    const addBtn = document.getElementById('focusEmptyAddBtn');
    addBtn.addEventListener('click', () => document.getElementById('quickAddInput').focus());
    if (restoreFocus) addBtn.focus({ preventScroll: true });
    return;
  }

  const running = !!task.timerStartedAt;
  const paused = !running && !!task.paused;
  const sessionSecs = task.sessionSeconds || 0; // the session before the running stretch
  const rest = data.queue.slice(1);
  const restDaily = rest.filter((t) => t.kind === 'daily').length;
  const restWeekly = rest.filter((t) => t.kind === 'weekly').length;
  const countParts = [];
  if (task.kind === 'daily' || restDaily) countParts.push(restDaily ? `${restDaily} more daily` : 'Last daily task');
  if (restWeekly) countParts.push(`${restWeekly} free-time`);
  const eyebrow = running ? 'Working on' : paused ? 'Paused' : task.kind === 'weekly' ? 'Free time' : 'Now';
  const todaySecs = task.todaySeconds || 0; // finished sessions today
  const title = escapeHtml(task.title);
  const longRun = running && task.runningSeconds >= LONG_RUN_SECONDS;

  card.innerHTML = `
    <div class="focus-top">
      <span class="focus-eyebrow">${running ? '<span class="focus-live-dot" aria-hidden="true"></span>' : ''}${eyebrow}</span>
      <span class="focus-count">${countParts.join(' · ')}</span>
    </div>
    <h2 class="focus-title">${title}</h2>
    <div class="focus-tags">
      <span class="tag tag-kind-${task.kind}">${KIND_LABELS[task.kind]}</span>
      <span class="tag tag-muted">${escapeHtml(scheduleText(task))}</span>
      ${missedTagHtml(task)}
    </div>
    ${task.notes ? `<p class="focus-notes">${escapeHtml(task.notes)}</p>` : ''}
    <div class="focus-timer${running ? ' running' : ''}${paused ? ' paused' : ''}" role="timer" aria-label="${paused ? 'Session, paused' : 'Current session'}" ${liveAttrs(running && task.timerStartedAt, sessionSecs)}>${fmtClock(sessionSecs + task.runningSeconds)}</div>
    <div class="focus-timer-meta">
      Today on this <strong ${liveAttrs(running && task.timerStartedAt, todaySecs, 'spent')}>${fmtSpent(todaySecs + task.runningSeconds)}</strong>
      · Total <strong ${liveAttrs(running && task.timerStartedAt, task.totalSeconds, 'spent')}>${fmtSpent(task.totalSeconds + task.runningSeconds)}</strong>
    </div>
    ${longRun ? '<p class="focus-warning" role="note">This timer has been running for over 8 hours. If you forgot to pause it, pause it now and correct the time in Records.</p>' : ''}
    <div class="focus-actions">
      ${running
        ? `<button type="button" class="btn btn-secondary btn-lg" data-focus="pause" data-icon="pause"><span class="btn-label">Pause</span></button>
           <button type="button" class="btn btn-primary btn-lg" data-focus="complete" data-icon="check"><span class="btn-label">Complete</span></button>`
        : `<button type="button" class="btn btn-primary btn-lg focus-start" data-focus="start" data-icon="play"><span class="btn-label">${paused ? 'Resume' : 'Start'}</span></button>
           <button type="button" class="btn btn-secondary btn-lg" data-focus="complete" data-icon="check"><span class="btn-label">Complete</span></button>`}
      <div class="focus-postpone">
        <button type="button" class="btn btn-ghost btn-lg" data-focus="postpone" data-icon="forward" aria-haspopup="true" aria-expanded="false"><span class="btn-label">Postpone</span></button>
        <div class="more-menu focus-menu">
          <button type="button" data-until="later">Later today</button>
          <button type="button" data-until="tomorrow">Tomorrow</button>
        </div>
      </div>
    </div>
    <button type="button" class="focus-edit" data-focus="edit" aria-label="Edit task: ${title}">Edit task</button>
  `;
  renderIcons(card);
  if (restoreFocus) card.querySelector('.focus-actions .btn').focus({ preventScroll: true });

  // While one action runs, the card's other actions wait: Pause and Complete
  // (or Start and Postpone) can't race each other.
  const actionButtons = [...card.querySelectorAll('[data-focus="start"], [data-focus="pause"], [data-focus="complete"], [data-focus="postpone"]')];
  const act = (action, body) => {
    refocusFocusCard = true;
    actionButtons.forEach((b) => { b.disabled = true; });
    return taskAction(task._id, action, body).finally(() => actionButtons.forEach((b) => { b.disabled = false; }));
  };
  const start = card.querySelector('[data-focus="start"]');
  if (start) start.addEventListener('click', () => act('start'));
  const pause = card.querySelector('[data-focus="pause"]');
  if (pause) pause.addEventListener('click', () => act('pause'));
  card.querySelector('[data-focus="complete"]').addEventListener('click', () => act('complete'));
  card.querySelector('[data-focus="edit"]').addEventListener('click', () => openTaskModal(task));
  wireMenu(card.querySelector('[data-focus="postpone"]'), card.querySelector('.focus-menu'), (until) => act('postpone', { until }));
}

// Everything after "Now". Free time is folded while daily tasks are still
// waiting (it's optional), and "Done today" starts folded.
function renderTodayLists(data) {
  const container = document.getElementById('todayLists');
  container.innerHTML = '';
  const rest = data.queue.slice(1);
  const upNext = rest.filter((t) => t.kind === 'daily');
  const freeTime = rest.filter((t) => t.kind === 'weekly');
  const dailyLeft = data.queue.some((t) => t.kind === 'daily');
  const freeTimeOpen = todaySections.freeTime === null ? !dailyLeft : todaySections.freeTime;

  if (upNext.length) container.appendChild(taskSection({ title: 'Up next', tasks: upNext, label: 'Next' }));
  if (freeTime.length) {
    container.appendChild(taskSection({ key: 'freeTime', title: 'Free time', tasks: freeTime, open: freeTimeOpen, label: upNext.length ? '' : 'Next' }));
  }
  if (data.postponed.length) container.appendChild(taskSection({ title: 'Postponed', tasks: data.postponed }));
  if (data.done.length) container.appendChild(taskSection({ key: 'done', title: 'Done today', tasks: data.done, open: todaySections.done }));
}

// A titled list of task rows; with a `key` it folds, showing its count.
function taskSection({ key = '', title, tasks, open = true, label = '' }) {
  const section = document.createElement('section');
  section.className = 'today-section';
  const headingId = `todaySection-${title.replace(/\W+/g, '')}`;
  section.setAttribute('aria-labelledby', headingId);
  const count = `<span class="today-section-count">${tasks.length}</span>`;
  if (key) {
    section.innerHTML = `<h2 class="today-section-head"><button type="button" class="today-section-toggle" id="${headingId}" aria-expanded="${open}"><span class="disclosure-chevron" aria-hidden="true"></span>${escapeHtml(title)} ${count}</button></h2>`;
    section.querySelector('button').addEventListener('click', () => {
      todaySections[key] = !open;
      renderTodayLists(todayData);
      document.getElementById(headingId).focus({ preventScroll: true });
    });
  } else {
    section.innerHTML = `<h2 class="today-section-head" id="${headingId}">${escapeHtml(title)} ${count}</h2>`;
  }
  if (open) {
    const list = document.createElement('div');
    list.className = 'task-list';
    tasks.forEach((t, i) => list.appendChild(buildTaskRow(t, { label: i === 0 ? label : '', postpone: true })));
    section.appendChild(list);
  }
  return section;
}

// ---------- Quick add ----------
// A title and Enter. Daily = due today (one day); Weekly = free time, until
// done. Repeats, other days and notes are under "More options".

const quickAddInput = document.getElementById('quickAddInput');
let quickKind = 'daily';
const QUICK_PLACEHOLDERS = { daily: 'Add a task for today…', weekly: 'Add a free-time task…' };

function setQuickKind(kind) {
  quickKind = kind;
  document.querySelectorAll('#quickAddKind .filter-tab').forEach((b) => b.classList.toggle('active', b.dataset.kind === kind));
  quickAddInput.placeholder = QUICK_PLACEHOLDERS[kind];
}
document.querySelectorAll('#quickAddKind .filter-tab').forEach((btn) => btn.addEventListener('click', () => setQuickKind(btn.dataset.kind)));

document.getElementById('quickAddForm').addEventListener('submit', (e) => {
  e.preventDefault();
  withBusy(document.getElementById('quickAddSubmit'), async () => {
    const title = quickAddInput.value.trim();
    if (!title) {
      setFieldError(quickAddInput, 'Type what you need to do first.');
      return;
    }
    try {
      const task = await apiSend(`${API}/tasks`, 'POST', { title, kind: quickKind, repeat: 'once' });
      quickAddInput.value = '';
      showToast(task.kind === 'weekly' ? `Added “${task.title}” to free time.` : `Added “${task.title}” to today.`);
      await refreshAllTaskViews();
    } catch (err) {
      showToast(err.serverError || "Couldn't add that task — try again.", 'danger');
    }
    quickAddInput.focus({ preventScroll: true });
  });
});

// The full form, starting from whatever was typed here.
document.getElementById('quickAddMoreBtn').addEventListener('click', () =>
  openTaskModal(null, { title: quickAddInput.value.trim(), kind: quickKind })
);

// ================================================================
// TASK MODAL (create + edit, shared by every page)
// ================================================================

let editingTask = null;
let tmKind = 'daily';
let tmWeekdays = new Set();
let tmWeeklyRepeat = false;
let tmFromQuickAdd = false; // opened from Today's quick add: saving clears what was typed there

const KIND_HINTS = {
  daily: "Has to be done on its day. A missed day carries over until it's done.",
  weekly: "Free-time work — done whenever there's room.",
};

// Schedule and notes are folded away: a plain task is a title and a type.
// The button shows what's chosen ("Today", "Mon, Wed · notes") either way.
function setTaskMoreOpen(open) {
  document.getElementById('tmMoreFields').classList.toggle('hidden', !open);
  document.getElementById('tmMoreBtn').setAttribute('aria-expanded', String(open));
}
document.getElementById('tmMoreBtn').addEventListener('click', (e) =>
  setTaskMoreOpen(e.currentTarget.getAttribute('aria-expanded') !== 'true')
);

function updateScheduleSummary() {
  let text;
  if (tmKind === 'daily') {
    const repeat = document.getElementById('tmRepeat').value;
    if (repeat === 'once') text = dayLabel(document.getElementById('tmDate').value || localDateString());
    else if (repeat === 'everyday') text = 'Every day';
    else text = tmWeekdays.size ? scheduleText({ kind: 'daily', repeat: 'weekdays', days: [...tmWeekdays] }) : 'Pick days';
  } else {
    text = tmWeeklyRepeat ? 'Every week' : 'Until done';
  }
  if (document.getElementById('tmNotes').value.trim()) text += ' · notes';
  document.getElementById('tmScheduleSummary').textContent = text;
}
document.getElementById('tmDate').addEventListener('change', updateScheduleSummary);
document.getElementById('tmNotes').addEventListener('input', updateScheduleSummary);

function updateTaskScheduleFields() {
  const daily = tmKind === 'daily';
  const repeat = document.getElementById('tmRepeat').value;
  document.getElementById('tmRepeatField').classList.toggle('hidden', !daily);
  document.getElementById('tmDateField').classList.toggle('hidden', !(daily && repeat === 'once'));
  document.getElementById('tmWeekdayField').classList.toggle('hidden', !(daily && repeat === 'weekdays'));
  document.getElementById('tmWeeklyRepeatField').classList.toggle('hidden', daily);
  updateScheduleSummary();
}

function setTaskKind(kind) {
  tmKind = kind;
  document.querySelectorAll('#tmKindTabs .filter-tab').forEach((b) => b.classList.toggle('active', b.dataset.kind === kind));
  document.getElementById('tmKindHint').textContent = KIND_HINTS[kind];
  updateTaskScheduleFields();
}
document.querySelectorAll('#tmKindTabs .filter-tab').forEach((btn) => btn.addEventListener('click', () => setTaskKind(btn.dataset.kind)));
document.getElementById('tmRepeat').addEventListener('change', updateTaskScheduleFields);

function renderWeekdayChips() {
  document.querySelectorAll('#tmWeekdayPicker .weekday-chip').forEach((chip) => chip.classList.toggle('active', tmWeekdays.has(chip.dataset.day)));
}
document.querySelectorAll('#tmWeekdayPicker .weekday-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    if (tmWeekdays.has(chip.dataset.day)) tmWeekdays.delete(chip.dataset.day);
    else tmWeekdays.add(chip.dataset.day);
    renderWeekdayChips();
    clearFieldError(chip);
    updateScheduleSummary();
  });
});

function setWeeklyRepeat(on) {
  tmWeeklyRepeat = on;
  document.getElementById('tmWeeklyToggle').classList.toggle('on', on);
  updateScheduleSummary();
}
document.getElementById('tmWeeklyToggle').addEventListener('click', () => setWeeklyRepeat(!tmWeeklyRepeat));

// `prefill` ({ title, kind }) comes from Today's quick add ("More options").
function openTaskModal(task, prefill = null) {
  editingTask = task || null;
  tmFromQuickAdd = !task && !!prefill;
  const today = localDateString();
  document.getElementById('taskModalTitle').textContent = task ? 'Edit task' : 'New task';
  document.getElementById('tmSaveBtn').textContent = task ? 'Save changes' : 'Create task';
  document.getElementById('tmDeleteBtn').style.display = task ? 'inline-flex' : 'none';
  document.getElementById('tmTitle').value = task ? task.title : (prefill && prefill.title) || '';
  document.getElementById('tmNotes').value = task ? task.notes || '' : '';

  setTaskKind(task ? task.kind : (prefill && prefill.kind) || 'daily');
  document.getElementById('tmRepeat').value = task && task.kind === 'daily' ? task.repeat : 'once';
  const date = document.getElementById('tmDate');
  const oneDay = task && task.kind === 'daily' && task.repeat === 'once';
  // An overdue one-day task keeps its day selectable; anything new is today or later.
  date.min = oneDay && task.date < today ? task.date : today;
  date.value = oneDay ? task.date : today;
  tmWeekdays = new Set(task && task.repeat === 'weekdays' ? task.days : []);
  renderWeekdayChips();
  setWeeklyRepeat(!!(task && task.kind === 'weekly' && task.repeat === 'weekly'));
  updateTaskScheduleFields();
  // Open when it's in use: a repeat, another day, notes -- or when asked for.
  const custom = !!task && (task.repeat !== 'once' || (task.kind === 'daily' && task.date !== today) || !!task.notes);
  setTaskMoreOpen(custom || tmFromQuickAdd);

  const meta = [];
  if (task) {
    meta.push(`Time on this task: ${fmtSpent(task.totalSeconds)}.`);
    if (task.leadId) meta.push('A follow-up for a lead — finishing it marks the lead contacted.');
    if (task.contentId) meta.push('Production task for a content item.');
  }
  document.getElementById('tmMeta').innerHTML = meta.map((m) => `<div>${escapeHtml(m)}</div>`).join('');
  document.getElementById('taskModalBackdrop').classList.remove('hidden');
}
function closeTaskModal() {
  document.getElementById('taskModalBackdrop').classList.add('hidden');
  editingTask = null;
  tmFromQuickAdd = false;
}
document.getElementById('taskModalClose').addEventListener('click', closeTaskModal);
document.getElementById('tmCancelBtn').addEventListener('click', closeTaskModal);
// Enter in the title saves, like the quick add.
document.getElementById('tmTitle').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    document.getElementById('tmSaveBtn').click();
  }
});

document.getElementById('tmSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const title = document.getElementById('tmTitle').value.trim();
  if (!title) {
    setFieldError(document.getElementById('tmTitle'), 'Give the task a title.');
    return;
  }
  const payload = { title, notes: document.getElementById('tmNotes').value, kind: tmKind };
  if (tmKind === 'daily') {
    payload.repeat = document.getElementById('tmRepeat').value;
    if (payload.repeat === 'once') payload.date = document.getElementById('tmDate').value || localDateString();
    if (payload.repeat === 'weekdays') {
      if (!tmWeekdays.size) {
        setTaskMoreOpen(true);
        setFieldError(document.querySelector('#tmWeekdayPicker .weekday-chip'), 'Pick at least one day.');
        return;
      }
      payload.days = [...tmWeekdays];
    }
  } else {
    payload.repeat = tmWeeklyRepeat ? 'weekly' : 'once';
  }

  try {
    if (editingTask) {
      await apiSend(`${API}/tasks/${editingTask._id}`, 'PATCH', payload);
      showToast('Task updated.');
    } else {
      const task = await apiSend(`${API}/tasks`, 'POST', payload);
      showToast(task.dueToday ? 'Task added to today.' : `Task added — ${scheduleText(task)}.`);
      if (tmFromQuickAdd) quickAddInput.value = '';
    }
    closeTaskModal();
    refreshAllTaskViews();
  } catch (err) {
    if (err.serverError && /day|date/i.test(err.serverError) && payload.repeat === 'once' && tmKind === 'daily') {
      setTaskMoreOpen(true);
      setFieldError(document.getElementById('tmDate'), err.serverError);
    } else {
      showToast(err.serverError || 'Something went wrong saving that task.', 'danger');
    }
  }
}));

document.getElementById('tmDeleteBtn').addEventListener('click', async () => {
  if (!editingTask) return;
  const ok = await confirmDialog('Delete task?', `"${editingTask.title}" will be deleted. Its time records are kept.`);
  if (!ok) return;
  try {
    await apiSend(`${API}/tasks/${editingTask._id}`, 'DELETE');
    showToast('Task deleted.');
    closeTaskModal();
    refreshAllTaskViews();
  } catch (err) {
    showToast("Couldn't delete that task — try again.", 'danger');
  }
});

// ================================================================
// TASKS PAGE
// ================================================================

// "open": everything still to do (Today shows only what's due today).
let taskFilter = 'open';
let taskSearch = '';
let tasksLoadSeq = 0; // the newest request wins

async function loadTasksPage() {
  const seq = ++tasksLoadSeq;
  let tasks;
  try {
    tasks = await apiGet(`${API}/tasks`);
  } catch (err) {
    if (seq !== tasksLoadSeq) return;
    const container = document.getElementById('taskListContainer');
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load tasks", message: 'Check your connection (and that the backend is running), then refresh.' });
    renderIcons(container);
    return;
  }
  if (seq !== tasksLoadSeq) return;
  cachedTasksAll = tasks;
  renderTaskList();
}

// Open work first -- the running task, then what's on today (the most
// behind first), daily before free time; then later days and postponed
// work -- and finished work last.
function compareTasks(a, b) {
  const onToday = (t) => Number(!!t.dueToday && !t.postponed);
  return (
    Number(isChecked(a)) - Number(isChecked(b)) ||
    Number(!!b.timerStartedAt) - Number(!!a.timerStartedAt) ||
    onToday(b) - onToday(a) ||
    (b.missedDays || 0) - (a.missedDays || 0) ||
    (a.kind === b.kind ? 0 : a.kind === 'daily' ? -1 : 1) ||
    (a.repeat === 'once' && b.repeat === 'once' ? String(a.date).localeCompare(String(b.date)) : 0) ||
    a.title.localeCompare(b.title)
  );
}

function filteredTasks() {
  let list = cachedTasksAll;
  if (taskFilter === 'open') list = list.filter((t) => t.status === 'pending');
  else if (taskFilter === 'daily') list = list.filter((t) => t.kind === 'daily' && t.status === 'pending');
  else if (taskFilter === 'weekly') list = list.filter((t) => t.kind === 'weekly' && t.status === 'pending');
  else list = list.filter((t) => t.status !== 'pending' || t.doneToday);

  if (taskSearch) {
    const q = taskSearch.toLowerCase();
    list = list.filter((t) => t.title.toLowerCase().includes(q));
  }
  if (taskFilter === 'done') return [...list].sort((a, b) => new Date(b.completedAt || b.updatedAt) - new Date(a.completedAt || a.updatedAt));
  return [...list].sort(compareTasks);
}

const TASK_EMPTY = {
  open: ['No open tasks', 'Add one here, or type it into Today.'],
  daily: ['No daily tasks', 'Daily tasks repeat every day, on chosen weekdays, or are for one day.'],
  weekly: ['No weekly tasks', 'Weekly tasks are free-time work — done whenever there’s room.'],
  done: ['Nothing finished yet', 'Completed tasks show up here.'],
};

function renderTaskList() {
  const container = document.getElementById('taskListContainer');
  const list = filteredTasks();
  container.innerHTML = '';
  if (!list.length) {
    const [title, message] = taskSearch ? ['No tasks match', 'Try a different search.'] : TASK_EMPTY[taskFilter];
    container.innerHTML = emptyStateHtml({
      icon: 'check',
      title,
      message,
      actionLabel: taskSearch || taskFilter === 'done' ? null : 'New task',
      actionId: 'tasksEmptyCreateBtn',
    });
    renderIcons(container);
    const btn = document.getElementById('tasksEmptyCreateBtn');
    if (btn) btn.addEventListener('click', () => openTaskModal());
    return;
  }
  list.forEach((t) => container.appendChild(buildTaskRow(t)));
}

document.getElementById('tasksNewTaskBtn').addEventListener('click', () => openTaskModal());
document.querySelectorAll('#taskFilterTabs .filter-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    taskFilter = btn.dataset.filter;
    document.querySelectorAll('#taskFilterTabs .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
    renderTaskList();
  });
});
document.getElementById('taskSearchInput').addEventListener('input', (e) => {
  taskSearch = e.target.value;
  renderTaskList();
});

// ================================================================
// RECORDS PAGE
// ================================================================
// Every timer session and every completion, grouped by day.

const OUTCOME_LABELS = { completed: 'Completed', paused: 'Paused', stopped: 'Stopped', postponed: 'Postponed' };
let recordDays = 1;
let cachedRecords = [];
let editingRecord = null;

async function loadRecordsPage() {
  const to = localDateString();
  const from = addDays(to, -(recordDays - 1));
  try {
    cachedRecords = (await apiGet(`${API}/time-logs?from=${from}&to=${to}`)).logs;
  } catch (err) {
    const container = document.getElementById('recordListContainer');
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load records", message: 'Check that the backend is running, then refresh.' });
    renderIcons(container);
    return;
  }
  renderRecords();
}

function renderRecords() {
  const logs = cachedRecords;
  const total = logs.reduce((sum, l) => sum + l.seconds, 0);
  document.getElementById('recTotal').textContent = fmtSpent(total);
  document.getElementById('recTotalLabel').textContent = recordDays === 1 ? 'Time tracked today' : `Time tracked · ${fmtSpent(total / recordDays)} a day`;
  document.getElementById('recSessions').textContent = logs.filter((l) => l.seconds > 0).length;
  document.getElementById('recCompleted').textContent = logs.filter((l) => l.outcome === 'completed').length;
  document.getElementById('recPostponed').textContent = logs.filter((l) => l.outcome === 'postponed').length;
  renderRecordList(logs);
  renderRecordsByTask(logs, total);
}

function renderRecordList(logs) {
  const container = document.getElementById('recordListContainer');
  container.innerHTML = '';
  const running = todayData && todayData.running;
  if (running) {
    const live = document.createElement('div');
    live.className = 'record-live';
    live.innerHTML = `<span class="focus-live-dot" aria-hidden="true"></span><span><strong>${escapeHtml(running.title)}</strong> is running · <span ${liveAttrs(running.timerStartedAt)}>${fmtClock(running.runningSeconds)}</span> — recorded when you pause or complete it.</span>`;
    container.appendChild(live);
  }
  if (!logs.length) {
    container.insertAdjacentHTML('beforeend', emptyStateHtml({
      icon: 'history',
      title: 'No records yet',
      message: recordDays === 1 ? 'Start a task on Today — its time lands here when you pause or complete it.' : 'Nothing recorded in this range.',
    }));
    renderIcons(container);
    return;
  }

  const byDay = new Map();
  logs.forEach((l) => {
    if (!byDay.has(l.date)) byDay.set(l.date, []);
    byDay.get(l.date).push(l);
  });
  [...byDay.keys()].sort().reverse().forEach((day) => {
    const dayLogs = byDay.get(day);
    const head = document.createElement('div');
    head.className = 'record-day';
    head.innerHTML = `<span>${escapeHtml(dayLabel(day))}</span><span>${fmtSpent(dayLogs.reduce((s, l) => s + l.seconds, 0))}</span>`;
    container.appendChild(head);
    const list = document.createElement('div');
    list.className = 'tx-list';
    dayLogs.forEach((l) => {
      const row = document.createElement('div');
      row.className = 'tx-row record-row';
      row.setAttribute('role', 'button');
      row.tabIndex = 0;
      row.setAttribute('aria-label', `Edit record: ${l.title}, ${OUTCOME_LABELS[l.outcome]}, ${fmtSpent(l.seconds)}`);
      const when = l.seconds >= 60 ? `${fmtBlockTime(l.startedAt)}–${fmtBlockTime(l.endedAt)}` : fmtBlockTime(l.startedAt);
      row.innerHTML = `
        <div class="record-time">${when}</div>
        <div class="tx-body">
          <div class="tx-title">${escapeHtml(l.title)}</div>
          <div class="tx-meta">${l.kind ? KIND_LABELS[l.kind] || '' : ''}</div>
        </div>
        <span class="status-pill outcome-${l.outcome}">${OUTCOME_LABELS[l.outcome]}</span>
        <div class="record-duration">${l.seconds ? fmtSpent(l.seconds) : '—'}</div>
      `;
      row.addEventListener('click', () => openRecordModal(l));
      list.appendChild(row);
    });
    container.appendChild(list);
  });
}

function renderRecordsByTask(logs, total) {
  const container = document.getElementById('recordByTaskContainer');
  const byTitle = new Map();
  logs.forEach((l) => byTitle.set(l.title, (byTitle.get(l.title) || 0) + l.seconds));
  const rows = [...byTitle].filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  if (!rows.length) {
    container.innerHTML = '<p class="all-fit-message">No time tracked in this range.</p>';
    return;
  }
  container.innerHTML = rows
    .map(([title, seconds]) => {
      const pct = total ? Math.round((seconds / total) * 100) : 0;
      return `
        <div class="category-row">
          <div class="category-row-top">
            <span>${escapeHtml(title)}</span>
            <span class="category-row-amount">${fmtSpent(seconds)} · ${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>`;
    })
    .join('');
}

document.querySelectorAll('#recordRangeTabs .filter-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    recordDays = Number(btn.dataset.days);
    document.querySelectorAll('#recordRangeTabs .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
    loadRecordsPage();
  });
});

function openRecordModal(log) {
  editingRecord = log;
  document.getElementById('rmSummary').textContent = `${log.title} · ${dayLabel(log.date)} ${fmtBlockTime(log.startedAt)} · ${OUTCOME_LABELS[log.outcome]}`;
  document.getElementById('rmMinutes').value = Math.round(log.seconds / 60);
  document.getElementById('recordModalBackdrop').classList.remove('hidden');
}
function closeRecordModal() {
  document.getElementById('recordModalBackdrop').classList.add('hidden');
  editingRecord = null;
}
document.getElementById('recordModalClose').addEventListener('click', closeRecordModal);
document.getElementById('rmCancelBtn').addEventListener('click', closeRecordModal);

document.getElementById('rmSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const input = document.getElementById('rmMinutes');
  const minutes = Number(input.value);
  if (input.value === '' || !(minutes >= 0 && minutes <= 1440)) {
    setFieldError(input, 'Enter minutes between 0 and 1440.');
    return;
  }
  try {
    await apiSend(`${API}/time-logs/${editingRecord._id}`, 'PATCH', { minutes });
    showToast('Record updated.');
    closeRecordModal();
    refreshAllTaskViews();
  } catch (err) {
    showToast(err.serverError || "Couldn't update that record.", 'danger');
  }
}));

document.getElementById('rmDeleteBtn').addEventListener('click', async () => {
  if (!editingRecord) return;
  const ok = await confirmDialog('Delete record?', `This ${fmtSpent(editingRecord.seconds)} session of "${editingRecord.title}" will be removed from your records.`);
  if (!ok) return;
  try {
    await apiSend(`${API}/time-logs/${editingRecord._id}`, 'DELETE');
    showToast('Record deleted.');
    closeRecordModal();
    refreshAllTaskViews();
  } catch (err) {
    showToast("Couldn't delete that record.", 'danger');
  }
});

// ================================================================
// INTELLIGENCE FEED
// ================================================================
// Stories are selected, scored and summarized by the backend pipeline;
// this page only renders them and sends feedback back.

const NEWS_CATEGORY_ICONS = { ai: 'cpu', technology: 'monitor', politics: 'landmark', business: 'trendingUp' };
const CONTENT_TYPE_LABELS = {
  reported_fact: 'Reported',
  official_statement: 'Official statement',
  analysis: 'Analysis',
  opinion: 'Opinion',
};
const SCORE_PARTS = [
  ['relevance', 'Relevance', 25],
  ['impact', 'Impact', 25],
  ['novelty', 'Novelty', 15],
  ['credibility', 'Credibility', 20],
  ['longTerm', 'Long-term', 15],
];

let newsView = 'feed';
let newsCategory = '';
let cachedNewsCards = [];
let newsStatusTimer = null;

function timeAgo(iso) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

// Like apiSend for GETs: a 404 HTML page from a backend that doesn't have
// the news routes (e.g. not redeployed yet) becomes a clear error instead
// of a JSON parse crash.
async function apiGet(url) {
  const res = await apiFetch(url);
  if (!res.ok) throw new Error(`GET ${url} failed with ${res.status}`);
  return res.json();
}

function renderNewsUnavailable(err) {
  console.error('[news]', err);
  const notDeployed = /failed with 404/.test(err.message);
  document.getElementById('newsDigest').innerHTML = `
    <div class="digest-running warn">
      ${notDeployed
        ? `The backend at ${escapeHtml(new URL(API, window.location.href).origin)} doesn't have the Intelligence feature yet — redeploy the backend (and run npm install) to enable it.`
        : "Couldn't reach the news service — check that the backend is running."}
    </div>`;
  document.getElementById('newsList').innerHTML = '';
  const refreshBtn = document.getElementById('newsRefreshBtn');
  refreshBtn.disabled = false;
  refreshBtn.querySelector('.btn-label').textContent = 'Refresh';
}

async function loadNewsPage() {
  try {
    await Promise.all([loadNewsStatusAndDigest(), loadNewsFeed()]);
  } catch (err) {
    renderNewsUnavailable(err);
  }
}

async function loadNewsFeed() {
  const params = new URLSearchParams({ view: newsView });
  if (newsCategory) params.set('category', newsCategory);
  cachedNewsCards = await apiGet(`${API}/news/feed?${params}`);
  renderNewsList();
}

async function loadNewsStatusAndDigest() {
  const [status, digest] = await Promise.all([apiGet(`${API}/news/status`), apiGet(`${API}/news/digest`)]);
  renderNewsDigest(status, digest);

  const refreshBtn = document.getElementById('newsRefreshBtn');
  refreshBtn.disabled = status.running;
  refreshBtn.querySelector('.btn-label').textContent = status.running ? 'Updating…' : 'Refresh';

  // While a run is in progress, poll until it finishes, then reload.
  clearTimeout(newsStatusTimer);
  if (status.running) {
    newsStatusTimer = setTimeout(async () => {
      try {
        await loadNewsStatusAndDigest();
        if (!document.getElementById('newsRefreshBtn').disabled) await loadNewsFeed(); // run just finished
      } catch (err) {
        renderNewsUnavailable(err);
      }
    }, 4000);
  }
}

function renderNewsDigest(status, digest) {
  const el = document.getElementById('newsDigest');
  const run = status.lastDone;
  const cats = digest.byCategory
    .map((c) => `<span class="digest-cat${c.count ? '' : ' muted'}"><span class="icon-inline" data-icon="${NEWS_CATEGORY_ICONS[c.key] || 'news'}"></span>${escapeHtml(c.label)} <strong>${c.count}</strong></span>`)
    .join('');

  let funnel = '';
  if (run) {
    const c = run.counts;
    const removed = c.alreadySeen + c.duplicates;
    const shown = c.show + c.priority;
    funnel = `
      <div class="digest-funnel" title="How the last update filtered the news">
        Last update ${timeAgo(run.finishedAt || run.createdAt)}:
        <span>${c.collected} collected</span> →
        <span>${removed} duplicates/seen</span> →
        <span>${c.ruleFiltered} noise removed</span> →
        <span>${c.scored} rated by AI</span> →
        <span><strong>${shown} shown</strong>${c.priority ? ` (${c.priority} priority)` : ''}</span>
        ${c.overCap ? `<span class="muted"> · ${c.overCap} lower-ranked held for next update</span>` : ''}
        ${run.aiFailures ? `<span class="warn"> · ${run.aiFailures} AI batch${run.aiFailures === 1 ? '' : 'es'} failed (AI error or rate limit) — those stories will be retried</span>` : ''}
      </div>`;
  }

  let runningLine = '';
  if (status.running && status.latest) {
    runningLine = `<div class="digest-running"><span class="spinner"></span> Updating — ${escapeHtml(status.latest.step)}… (AI calls are spaced out, this takes a few minutes)</div>`;
  } else if (status.latest && status.latest.status === 'failed') {
    runningLine = `<div class="digest-running warn">Last update failed: ${escapeHtml(status.latest.error || 'unknown error')}</div>`;
  }

  el.innerHTML = `
    <div class="digest-top">
      <div>
        <div class="digest-eyebrow">Your daily intelligence · last 24h</div>
        <div class="digest-headline">${digest.total} ${digest.total === 1 ? 'story' : 'stories'} · ~${digest.readMinutes} min read</div>
      </div>
      <div class="digest-cats">${cats}</div>
    </div>
    ${runningLine}
    ${funnel}
  `;
  renderIcons(el);
}

function newsEmptyState() {
  if (newsView === 'saved') {
    return emptyStateHtml({ icon: 'news', title: 'Nothing saved yet', message: 'Tap “More like this” on a story to save it here.' });
  }
  if (newsView === 'maybe') {
    return emptyStateHtml({ icon: 'news', title: 'No borderline stories', message: 'Stories scoring 60–74 land here.' });
  }
  return emptyStateHtml({
    icon: 'news',
    title: 'Nothing important right now',
    message: 'Every story that reached the filter scored too low to be worth your time. That’s the filter working — check back after the next update.',
  });
}

function renderNewsList() {
  const container = document.getElementById('newsList');
  container.innerHTML = '';
  if (!cachedNewsCards.length) {
    container.innerHTML = newsEmptyState();
    renderIcons(container);
    return;
  }
  cachedNewsCards.forEach((card) => container.appendChild(buildNewsCard(card)));
}

function buildNewsCard(card) {
  const el = document.createElement('article');
  el.className = `news-card tier-${card.tier}${card.feedback === 'not_useful' ? ' dimmed' : ''}`;
  el.dataset.id = card.id;

  const also = (card.alsoReportedBy || [])
    .map((r) => `<a href="${escapeHtml(r.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.sourceName)}</a>`)
    .join(', ');
  const image = card.imageUrls && card.imageUrls[0]
    ? `<img class="news-image" src="${escapeHtml(card.imageUrls[0])}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
    : '';
  const tierBadge = card.tier === 'priority' ? '<span class="badge badge-priority">Priority</span>' : card.tier === 'maybe' ? '<span class="badge">Maybe</span>' : '';
  const scoreBars = SCORE_PARTS.map(([key, label, max]) => {
    const v = card.scores ? card.scores[key] : 0;
    return `<div class="score-row"><span>${label}</span><div class="score-track"><div class="score-fill" style="width:${Math.round((v / max) * 100)}%"></div></div><span class="score-num">${v}/${max}</span></div>`;
  }).join('');
  const penalties = card.scores
    ? [['clickbait', 'Clickbait'], ['lowInfo', 'Low information'], ['repetition', 'Repetition']]
        .filter(([k]) => card.scores[k])
        .map(([k, l]) => `${l} −${card.scores[k]}`)
        .concat(card.scores.personal ? [`Your feedback ${card.scores.personal > 0 ? '+' : '−'}${Math.abs(card.scores.personal)}`] : [])
    : [];

  el.innerHTML = `
    <div class="news-card-body">
      <div class="news-card-text">
        <div class="news-meta-top">
          <span class="news-cat"><span class="icon-inline" data-icon="${NEWS_CATEGORY_ICONS[card.category] || 'news'}"></span>${escapeHtml(card.categoryLabel || '')}${card.subtopic ? ` · ${escapeHtml(card.subtopic)}` : ''}</span>
          ${tierBadge}
          ${card.contentType ? `<span class="badge badge-ct ct-${card.contentType}">${CONTENT_TYPE_LABELS[card.contentType] || ''}</span>` : ''}
        </div>
        <h3 class="news-title"><a href="${escapeHtml(card.originalArticleUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(card.title)}</a></h3>
        <p class="news-summary">${escapeHtml(card.summary || '')}</p>
        ${card.isAiSummary ? '' : '<p class="news-note">Excerpt from the source (not summarized)</p>'}
        ${card.whyItMatters ? `<p class="news-why"><strong>Why it matters:</strong> ${escapeHtml(card.whyItMatters)}</p>` : ''}
        <div class="news-source">
          Source: <a href="${escapeHtml(card.originalArticleUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(card.sourceName)}</a>
          · ${timeAgo(card.publishedAt)}
          ${also ? `<span class="news-also">· Also reported by ${also}</span>` : ''}
        </div>
      </div>
      ${image}
    </div>
    <div class="news-actions">
      <button class="news-btn${card.feedback === 'useful' ? ' active' : ''}" data-action="useful" data-icon="thumbsUp" title="Useful" aria-label="Useful" aria-pressed="${card.feedback === 'useful'}"><span class="btn-text">Useful</span></button>
      <button class="news-btn${card.feedback === 'not_useful' ? ' active' : ''}" data-action="not_useful" data-icon="thumbsDown" title="Not useful" aria-label="Not useful" aria-pressed="${card.feedback === 'not_useful'}"><span class="btn-text">Not useful</span></button>
      <button class="news-btn${card.starred ? ' active' : ''}" data-action="more_like_this" data-icon="star" title="More like this (also saves it)" aria-label="More like this (also saves it)" aria-pressed="${card.starred}"><span class="btn-text">More like this</span></button>
      <div class="timeline-actions">
        <button class="news-btn more-btn" data-icon="more" title="More options" aria-label="More options" aria-haspopup="true" aria-expanded="false"></button>
        <div class="more-menu">
          ${card.subtopic ? `<button data-action="block_topic"><span class="icon-inline" data-icon="ban"></span>Don't show "${escapeHtml(card.subtopic)}"</button>` : ''}
          <button data-action="block_source"><span class="icon-inline" data-icon="bellOff"></span>Don't show ${escapeHtml(card.sourceName)}</button>
        </div>
      </div>
      <button class="news-why-toggle" aria-expanded="false">Why am I seeing this?</button>
    </div>
    <div class="news-why-panel hidden">
      <div class="why-title">Why this was selected · score ${card.importanceScore}/100</div>
      <ul>${(card.whySelected || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
      <div class="score-grid">${scoreBars}</div>
      ${penalties.length ? `<div class="score-penalties">${penalties.join(' · ')}</div>` : ''}
      ${card.originalTitle && card.originalTitle !== card.title ? `<div class="score-penalties">Original headline: “${escapeHtml(card.originalTitle)}”</div>` : ''}
    </div>
  `;

  renderIcons(el);
  const img = el.querySelector('.news-image');
  if (img) img.addEventListener('error', () => img.remove());

  el.querySelector('.news-why-toggle').addEventListener('click', (e) => {
    const hidden = el.querySelector('.news-why-panel').classList.toggle('hidden');
    e.currentTarget.setAttribute('aria-expanded', String(!hidden));
  });
  el.querySelector('.more-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    const menu = el.querySelector('.more-menu');
    const wasOpen = menu.classList.contains('open');
    closeAllMenus();
    if (wasOpen) return;
    menu.style.left = '';
    menu.classList.add('open');
    // Keep the menu on screen on narrow phones.
    const overflow = menu.getBoundingClientRect().right - (window.innerWidth - 8);
    if (overflow > 0) menu.style.left = `${-overflow}px`;
  });
  el.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => sendNewsFeedback(card, btn.dataset.action));
  });
  return el;
}

async function sendNewsFeedback(card, action) {
  closeAllMenus();
  try {
    const { story } = await apiSend(`${API}/news/articles/${card.id}/feedback`, 'POST', { action });
    if (action === 'block_topic' || action === 'block_source') {
      const matches = (c) => (action === 'block_topic' ? c.subtopic === card.subtopic : c.sourceName === card.sourceName);
      cachedNewsCards = cachedNewsCards.filter((c) => !matches(c));
      renderNewsList();
      showToast(action === 'block_topic' ? `Hidden: "${card.subtopic}". Undo in Preferences.` : `Hidden: ${card.sourceName}. Undo in Preferences.`);
      loadNewsStatusAndDigest().catch(renderNewsUnavailable);
      return;
    }
    Object.assign(card, story);
    const existing = document.querySelector(`.news-card[data-id="${card.id}"]`);
    if (newsView === 'saved' && !card.starred) {
      cachedNewsCards = cachedNewsCards.filter((c) => c.id !== card.id);
      renderNewsList();
    } else if (existing) {
      existing.replaceWith(buildNewsCard(card));
    }
    const messages = {
      useful: card.feedback === 'useful' ? 'Thanks — more stories like this.' : 'Feedback removed.',
      not_useful: card.feedback === 'not_useful' ? 'Got it — fewer stories like this.' : 'Feedback removed.',
      more_like_this: card.starred ? 'Saved — and you’ll see more like this.' : 'Removed from Saved.',
    };
    showToast(messages[action]);
  } catch (err) {
    showToast('Could not save that feedback.', 'danger');
  }
}

document.querySelectorAll('#newsTabs .filter-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    newsView = btn.dataset.view;
    newsCategory = btn.dataset.category;
    document.querySelectorAll('#newsTabs .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
    loadNewsFeed().catch(renderNewsUnavailable);
  });
});

document.getElementById('newsRefreshBtn').addEventListener('click', async () => {
  try {
    const res = await apiFetch(`${API}/news/refresh`, { method: 'POST' });
    if (res.status === 409) showToast('An update is already running.');
    else if (res.ok) showToast('Updating your feed — this takes a few minutes.');
    else throw new Error(`POST ${API}/news/refresh failed with ${res.status}`);
    await loadNewsStatusAndDigest();
  } catch (err) {
    showToast("Couldn't start an update.", 'danger');
    renderNewsUnavailable(err);
  }
});

// ---------- Preferences ----------

async function openNewsPrefs() {
  let prefs;
  let sources;
  try {
    [prefs, sources] = await Promise.all([apiGet(`${API}/news/preferences`), apiGet(`${API}/news/sources`)]);
  } catch (err) {
    showToast("Couldn't load feed preferences — try again.", 'danger');
    return;
  }
  renderNewsPrefs(prefs, sources);
  document.getElementById('newsPrefsBackdrop').classList.remove('hidden');
}

async function patchNewsPrefs(body) {
  try {
    const prefs = await apiSend(`${API}/news/preferences`, 'PATCH', body);
    const sources = await (await apiFetch(`${API}/news/sources`)).json();
    renderNewsPrefs({ ...prefs, taxonomy: currentTaxonomy }, sources);
  } catch (err) {
    showToast('Could not save preferences.', 'danger');
  }
}

let currentTaxonomy = {};

function renderNewsPrefs(prefs, sources) {
  currentTaxonomy = prefs.taxonomy || currentTaxonomy;

  const catEl = document.getElementById('newsPrefCategories');
  catEl.innerHTML = Object.entries(currentTaxonomy)
    .map(
      ([key, c]) => `
      <div class="pref-toggle-row">
        <button type="button" class="toggle${prefs.categories[key] ? ' on' : ''}" data-cat="${key}" role="switch" aria-checked="${!!prefs.categories[key]}" aria-label="${escapeHtml(c.label)} news"></button>
        <span><span class="icon-inline" data-icon="${NEWS_CATEGORY_ICONS[key] || 'news'}"></span>${escapeHtml(c.label)}</span>
      </div>`
    )
    .join('');
  renderIcons(catEl);
  catEl.querySelectorAll('[data-cat]').forEach((t) =>
    t.addEventListener('click', () => patchNewsPrefs({ categories: { [t.dataset.cat]: !prefs.categories[t.dataset.cat] } }))
  );

  const digestToggle = document.getElementById('newsDigestToggle');
  digestToggle.classList.toggle('on', prefs.digestEnabled);
  digestToggle.onclick = () => patchNewsPrefs({ digestEnabled: !prefs.digestEnabled });

  const chips = (list, kind) =>
    list.length
      ? list.map((v) => `<span class="chip">${escapeHtml(v)}<button type="button" data-kind="${kind}" data-value="${escapeHtml(v)}" title="Show again">×</button></span>`).join('')
      : '<span class="settings-row-hint">None</span>';
  document.getElementById('newsBlockedTopics').innerHTML = chips(prefs.blockedTopics, 'topic');
  document.getElementById('newsBlockedSources').innerHTML = chips(prefs.blockedSources, 'source');
  document.querySelectorAll('#newsBlockedTopics [data-kind], #newsBlockedSources [data-kind]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.kind === 'topic') patchNewsPrefs({ blockedTopics: prefs.blockedTopics.filter((t) => t !== b.dataset.value) });
      else patchNewsPrefs({ blockedSources: prefs.blockedSources.filter((s) => s !== b.dataset.value) });
    })
  );

  const srcEl = document.getElementById('newsSourceList');
  srcEl.innerHTML = sources
    .map(
      (s) => `
      <div class="pref-toggle-row">
        <button type="button" class="toggle${s.enabled ? ' on' : ''}" data-source="${s._id}" data-enabled="${s.enabled}" role="switch" aria-checked="${s.enabled}" aria-label="Source: ${escapeHtml(s.name)}"></button>
        <span>${escapeHtml(s.name)} <span class="settings-row-hint">· ${escapeHtml(currentTaxonomy[s.category] ? currentTaxonomy[s.category].label : s.category)} · credibility ${s.credibility}/20${s.lastError ? ' · <span class="warn">last fetch failed</span>' : ''}</span></span>
      </div>`
    )
    .join('');
  srcEl.querySelectorAll('[data-source]').forEach((t) =>
    t.addEventListener('click', async () => {
      try {
        await apiSend(`${API}/news/sources/${t.dataset.source}`, 'PATCH', { enabled: t.dataset.enabled !== 'true' });
        const fresh = await (await apiFetch(`${API}/news/sources`)).json();
        renderNewsPrefs(prefs, fresh);
      } catch (err) {
        showToast('Could not update that source.', 'danger');
      }
    })
  );
}

function closeNewsPrefs() {
  document.getElementById('newsPrefsBackdrop').classList.add('hidden');
  loadNewsPage(); // blocks/unblocks and category toggles change what's visible
}
document.getElementById('newsPrefsBtn').addEventListener('click', openNewsPrefs);
document.getElementById('newsPrefsClose').addEventListener('click', closeNewsPrefs);
document.getElementById('newsPrefsDoneBtn').addEventListener('click', closeNewsPrefs);

// ================================================================
// NOTES PAGE
// ================================================================

let cachedNotes = [];
let noteSearch = '';
let noteSearchTimer = null;
let editingNoteId = null;
let notePinOn = false;

function fmtShortDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

let notesLoadSeq = 0; // typing a search sends several requests; only the newest is shown

async function loadNotesPage() {
  const seq = ++notesLoadSeq;
  const url = noteSearch ? `${API}/notes?q=${encodeURIComponent(noteSearch)}` : `${API}/notes`;
  let notes;
  try {
    notes = await apiGet(url);
  } catch (err) {
    if (seq !== notesLoadSeq) return;
    const container = document.getElementById('noteGridContainer');
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load notes", message: 'Check your connection (and that the backend is running), then refresh.' });
    renderIcons(container);
    return;
  }
  if (seq !== notesLoadSeq) return;
  cachedNotes = notes;
  renderNoteGrid();
}

function renderNoteGrid() {
  const container = document.getElementById('noteGridContainer');
  container.innerHTML = '';

  if (!cachedNotes.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'note',
      title: noteSearch ? 'No notes match' : 'No notes yet',
      message: noteSearch ? 'Try a different search.' : 'Write one here, or tell Sairaa "note that…" in Chat.',
      actionLabel: noteSearch ? null : 'New note',
      actionId: 'notesEmptyCreateBtn',
    });
    renderIcons(container);
    const btn = document.getElementById('notesEmptyCreateBtn');
    if (btn) btn.addEventListener('click', () => openNoteModal());
    return;
  }

  cachedNotes.forEach((n) => {
    const card = document.createElement('div');
    card.className = 'note-card';
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-label', `Open note: ${n.title}`);
    card.innerHTML = `
      <div class="note-card-title">
        ${n.pinned ? '<span class="note-pin" data-icon="pin" title="Pinned"></span>' : ''}
        <span>${escapeHtml(n.title)}</span>
      </div>
      ${n.content ? `<div class="note-card-content">${escapeHtml(n.content)}</div>` : ''}
      <div class="note-card-meta">Edited ${fmtShortDate(n.updatedAt)}</div>
    `;
    card.addEventListener('click', () => openNoteModal(n));
    container.appendChild(card);
  });
  renderIcons(container);
}

function setNotePin(on) {
  notePinOn = on;
  document.getElementById('nmPinToggle').classList.toggle('on', on);
}
document.getElementById('nmPinToggle').addEventListener('click', () => setNotePin(!notePinOn));

function openNoteModal(note) {
  editingNoteId = note ? note._id : null;
  document.getElementById('noteModalTitle').textContent = note ? 'Edit note' : 'New note';
  document.getElementById('nmDeleteBtn').style.display = note ? 'inline-flex' : 'none';
  document.getElementById('nmTitle').value = note ? note.title : '';
  document.getElementById('nmContent').value = note ? note.content : '';
  setNotePin(!!(note && note.pinned));
  document.getElementById('noteModalBackdrop').classList.remove('hidden');
}
function closeNoteModal() {
  document.getElementById('noteModalBackdrop').classList.add('hidden');
  editingNoteId = null;
}
document.getElementById('notesNewNoteBtn').addEventListener('click', () => openNoteModal());
document.getElementById('noteModalClose').addEventListener('click', closeNoteModal);
document.getElementById('nmCancelBtn').addEventListener('click', closeNoteModal);

document.getElementById('nmSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const title = document.getElementById('nmTitle').value.trim();
  const content = document.getElementById('nmContent').value;
  if (!title && !content.trim()) {
    setFieldError(document.getElementById('nmTitle'), 'Write a title or some content first.');
    return;
  }
  try {
    if (editingNoteId) {
      if (!title) {
        setFieldError(document.getElementById('nmTitle'), 'A saved note needs a title.');
        return;
      }
      await apiSend(`${API}/notes/${editingNoteId}`, 'PATCH', { title, content, pinned: notePinOn });
      showToast('Note updated.');
    } else {
      await apiSend(`${API}/notes`, 'POST', { title, content, pinned: notePinOn });
      showToast('Note saved.');
    }
    closeNoteModal();
    loadNotesPage();
  } catch (err) {
    showToast('Something went wrong saving that note.', 'danger');
  }
}));

document.getElementById('nmDeleteBtn').addEventListener('click', async () => {
  const title = document.getElementById('nmTitle').value;
  const ok = await confirmDialog('Delete note?', `"${title}" will be permanently deleted. This cannot be undone.`);
  if (!ok) return;
  try {
    await apiSend(`${API}/notes/${editingNoteId}`, 'DELETE');
    showToast('Note deleted.');
    closeNoteModal();
    loadNotesPage();
  } catch (err) {
    showToast('Could not delete that note.', 'danger');
  }
});

document.getElementById('noteSearchInput').addEventListener('input', (e) => {
  noteSearch = e.target.value.trim();
  clearTimeout(noteSearchTimer);
  noteSearchTimer = setTimeout(loadNotesPage, 250);
});

// ================================================================
// FINANCE PAGE
// ================================================================

function fmtMoney(amount) {
  const abs = Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return `${amount < 0 ? '−' : ''}Rs ${abs}`;
}

let financeMonth = localDateString().slice(0, 7);
let financeFilter = 'all';
let cachedTransactions = [];
let editingTransactionId = null;
let txType = 'expense';

let financeLoadSeq = 0; // switching months quickly: only the newest month is shown

async function loadFinancePage() {
  const seq = ++financeLoadSeq;
  let transactions;
  let summary;
  try {
    [transactions, summary] = await Promise.all([
      apiGet(`${API}/finance/transactions?month=${financeMonth}`),
      apiGet(`${API}/finance/summary?month=${financeMonth}`),
    ]);
  } catch (err) {
    if (seq !== financeLoadSeq) return;
    const container = document.getElementById('transactionListContainer');
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load money records", message: 'Check your connection (and that the backend is running), then refresh.' });
    renderIcons(container);
    return;
  }
  if (seq !== financeLoadSeq) return;
  cachedTransactions = transactions;
  renderFinanceSummary(summary);
  renderTransactionList();
  renderCategoryBreakdown(summary);
}

function renderFinanceSummary(summary) {
  document.getElementById('finIncome').textContent = fmtMoney(summary.income);
  document.getElementById('finExpense').textContent = fmtMoney(summary.expense);
  const balanceEl = document.getElementById('finBalance');
  balanceEl.textContent = fmtMoney(summary.balance);
  balanceEl.classList.toggle('negative', summary.balance < 0);
  document.getElementById('finCount').textContent = summary.count;
}

function renderTransactionList() {
  const container = document.getElementById('transactionListContainer');
  const list = financeFilter === 'all' ? cachedTransactions : cachedTransactions.filter((t) => t.type === financeFilter);
  container.innerHTML = '';

  if (!list.length) {
    const hasAny = cachedTransactions.length > 0;
    container.innerHTML = emptyStateHtml({
      icon: 'wallet',
      title: hasAny ? 'Nothing here' : 'No records this month',
      message: hasAny ? 'Try a different filter.' : 'Add one here, or tell Sairaa "spent 500 on lunch" in Chat.',
      actionLabel: hasAny ? null : 'New record',
      actionId: 'financeEmptyCreateBtn',
    });
    renderIcons(container);
    const btn = document.getElementById('financeEmptyCreateBtn');
    if (btn) btn.addEventListener('click', () => openTransactionModal());
    return;
  }

  const listEl = document.createElement('div');
  listEl.className = 'tx-list';
  list.forEach((t) => {
    const row = document.createElement('div');
    row.className = 'tx-row';
    const sign = t.type === 'income' ? '+' : '−';
    row.innerHTML = `
      <div class="tx-icon ${t.type}" data-icon="${t.type === 'income' ? 'arrowDown' : 'arrowUp'}"></div>
      <div class="tx-body">
        <div class="tx-title" role="button" tabindex="0" aria-label="Edit record: ${escapeHtml(t.description || capitalize(t.category))}, ${t.type} ${fmtMoney(t.amount)}">${escapeHtml(t.description || capitalize(t.category))}</div>
        <div class="tx-meta">${escapeHtml(capitalize(t.category))} · ${fmtShortDate(`${t.date}T00:00:00`)}</div>
      </div>
      <div class="tx-amount ${t.type}">${sign}${fmtMoney(t.amount)}</div>
      <button type="button" class="tx-delete" data-icon="trash" title="Delete record" aria-label="Delete record"></button>
    `;
    row.addEventListener('click', () => openTransactionModal(t));
    row.querySelector('.tx-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTransaction(t);
    });
    listEl.appendChild(row);
  });
  container.appendChild(listEl);
  renderIcons(container);
}

async function deleteTransaction(t) {
  const label = `${t.description || capitalize(t.category)} · ${fmtMoney(t.amount)} (${t.type}) on ${fmtShortDate(`${t.date}T00:00:00`)}`;
  const ok = await confirmDialog('Delete record?', `${label} will be permanently deleted. This cannot be undone.`);
  if (!ok) return false;
  try {
    await apiSend(`${API}/finance/transactions/${t._id}`, 'DELETE');
    showToast('Record deleted.');
    loadFinancePage();
    return true;
  } catch (err) {
    showToast('Could not delete that record.', 'danger');
    return false;
  }
}

function renderCategoryBreakdown(summary) {
  const container = document.getElementById('categoryBreakdownContainer');
  const expenses = summary.byCategory.filter((c) => c.type === 'expense');
  if (!expenses.length) {
    container.innerHTML = '<p class="all-fit-message">No expenses this month.</p>';
    return;
  }
  container.innerHTML = expenses
    .map((c) => {
      const pct = summary.expense ? Math.round((c.total / summary.expense) * 100) : 0;
      return `
        <div class="category-row">
          <div class="category-row-top">
            <span>${escapeHtml(capitalize(c.category))}</span>
            <span class="category-row-amount">${fmtMoney(c.total)} · ${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join('');
}

document.querySelectorAll('#financeFilterTabs .filter-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    financeFilter = btn.dataset.filter;
    document.querySelectorAll('#financeFilterTabs .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
    renderTransactionList();
  });
});

const financeMonthInput = document.getElementById('financeMonthInput');
financeMonthInput.value = financeMonth;
financeMonthInput.addEventListener('change', () => {
  financeMonth = financeMonthInput.value || localDateString().slice(0, 7);
  loadFinancePage();
});

function setTxType(type) {
  txType = type;
  document.querySelectorAll('#txTypeTabs .filter-tab').forEach((b) => b.classList.toggle('active', b.dataset.type === type));
}
document.querySelectorAll('#txTypeTabs .filter-tab').forEach((btn) => btn.addEventListener('click', () => setTxType(btn.dataset.type)));

function openTransactionModal(t) {
  editingTransactionId = t ? t._id : null;
  document.getElementById('txModalTitle').textContent = t ? 'Edit record' : 'New record';
  document.getElementById('txDeleteBtn').style.display = t ? 'inline-flex' : 'none';
  setTxType(t ? t.type : 'expense');
  document.getElementById('txAmount').value = t ? t.amount : '';
  document.getElementById('txDate').value = t ? t.date : localDateString();
  document.getElementById('txCategory').value = t ? t.category : '';
  document.getElementById('txDescription').value = t ? t.description : '';
  document.getElementById('txModalBackdrop').classList.remove('hidden');
}
function closeTransactionModal() {
  document.getElementById('txModalBackdrop').classList.add('hidden');
  editingTransactionId = null;
}
document.getElementById('financeNewRecordBtn').addEventListener('click', () => openTransactionModal());
document.getElementById('txModalClose').addEventListener('click', closeTransactionModal);
document.getElementById('txCancelBtn').addEventListener('click', closeTransactionModal);

document.getElementById('txSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const amount = Number(document.getElementById('txAmount').value);
  if (!(amount > 0)) {
    setFieldError(document.getElementById('txAmount'), 'Enter an amount greater than 0, e.g. 500.');
    return;
  }
  const payload = {
    type: txType,
    amount,
    date: document.getElementById('txDate').value || localDateString(),
    category: document.getElementById('txCategory').value.trim() || 'other',
    description: document.getElementById('txDescription').value.trim(),
  };
  try {
    if (editingTransactionId) {
      await apiSend(`${API}/finance/transactions/${editingTransactionId}`, 'PATCH', payload);
      showToast('Record updated.');
    } else {
      await apiSend(`${API}/finance/transactions`, 'POST', payload);
      showToast('Record saved.');
    }
    closeTransactionModal();
    loadFinancePage();
  } catch (err) {
    showToast('Something went wrong saving that record.', 'danger');
  }
}));

document.getElementById('txDeleteBtn').addEventListener('click', async () => {
  const t = cachedTransactions.find((x) => x._id === editingTransactionId);
  if (t && (await deleteTransaction(t))) closeTransactionModal();
});

// ================================================================
// CALENDAR PAGE
// ================================================================
// The daily tasks on each day, from the same rules Today uses. Weekly
// (free-time) tasks have no day, so they stay on the Tasks page.

let calendarTab = 'today';
document.querySelectorAll('#calendarTabs .filter-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    calendarTab = btn.dataset.cal;
    document.querySelectorAll('#calendarTabs .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
    loadCalendarPage();
  });
});

async function loadCalendarPage() {
  const container = document.getElementById('calendarContent');
  let days;
  try {
    days = await apiGet(`${API}/tasks/agenda?days=${calendarTab === 'week' ? 7 : 2}`);
  } catch (err) {
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load the calendar", message: 'Check that the backend is running, then refresh.' });
    renderIcons(container);
    return;
  }
  const shown = calendarTab === 'today' ? [days[0]] : calendarTab === 'tomorrow' ? [days[1]] : days;

  container.innerHTML = '';
  shown.forEach((day) => {
    const section = document.createElement('div');
    section.className = 'agenda-day';
    const done = day.tasks.filter((t) => t.done).length;
    const date = new Date(`${day.date}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'short', day: 'numeric' });
    const relative = ['Today', 'Tomorrow'].includes(dayLabel(day.date)) ? `${dayLabel(day.date)} · ` : '';
    section.innerHTML = `
      <div class="record-day"><span>${escapeHtml(relative + date)}</span><span>${day.tasks.length ? `${done} of ${day.tasks.length} done` : ''}</span></div>
      ${day.tasks.length
        ? day.tasks
            .map(
              (t) => `
          <div class="agenda-row" role="button" tabindex="0" data-id="${escapeHtml(t._id)}" aria-label="Edit task: ${escapeHtml(t.title)}">
            <span class="agenda-mark${t.done ? ' done' : ''}" ${t.done ? 'data-icon="check"' : ''} aria-hidden="true"></span>
            <span class="agenda-title${t.done ? ' done-text' : ''}">${escapeHtml(t.title)}</span>
            ${missedTagHtml(t)}
            <span class="agenda-repeat">${t.repeat === 'once' ? 'One day' : escapeHtml(scheduleText({ kind: 'daily', ...t }))}</span>
          </div>`
            )
            .join('')
        : '<p class="agenda-empty">No daily tasks on this day.</p>'}
    `;
    container.appendChild(section);
  });
  renderIcons(container);
  container.querySelectorAll('.agenda-row').forEach((row) => row.addEventListener('click', () => openTaskModalById(row.dataset.id)));
}

// ================================================================
// SETTINGS PAGE
// ================================================================

async function loadSettingsPage() {
  await loadSessionsList();
}

document.getElementById('eveningReviewBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  try {
    await apiSend(`${API}/reviews/evening`, 'POST');
    showToast('Evening review sent to Chat.');
  } catch (err) {
    showToast("Couldn't run the evening review — try again.", 'danger');
  }
}));
document.getElementById('weeklyReviewBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  try {
    await apiSend(`${API}/reviews/weekly`, 'POST');
    showToast('Weekly review sent to Chat.');
  } catch (err) {
    showToast("Couldn't run the weekly review — try again.", 'danger');
  }
}));

document.getElementById('newChatBtn').addEventListener('click', () => {
  switchToSession(crypto.randomUUID());
  showToast('Started a new chat.');
});
document.getElementById('deleteChatBtn').addEventListener('click', async () => {
  const ok = await confirmDialog('Delete this conversation?', 'This cannot be undone.');
  if (!ok) return;
  try {
    await apiSend(`${API}/sessions/${currentSessionId}`, 'DELETE');
  } catch (err) {
    showToast("Couldn't delete this conversation — try again.", 'danger');
    return;
  }
  switchToSession(crypto.randomUUID());
  showToast('Conversation deleted.');
});

async function loadSessionsList() {
  const list = document.getElementById('sessionsList');
  let sessions;
  try {
    sessions = await apiGet(`${API}/sessions`);
  } catch (err) {
    list.innerHTML = '<p class="settings-row-hint">Couldn’t load past sessions — refresh to try again.</p>';
    return;
  }
  list.innerHTML = '';

  if (sessions.length === 0) {
    list.innerHTML = '<p class="settings-row-hint">No past sessions yet.</p>';
    return;
  }

  sessions.forEach((s) => {
    const row = document.createElement('div');
    row.className = 'session-row';
    const started = new Date(s.startedAt).toLocaleString();
    row.innerHTML = `
      <span class="session-preview" role="button" tabindex="0" aria-label="Open conversation: ${escapeHtml(s.preview || 'empty')}">${escapeHtml(s.preview || '(empty)')}</span>
      <span class="session-meta">
        <span>${started} · ${s.messageCount} msg${s.messageCount === 1 ? '' : 's'}</span>
        <button class="session-delete" data-id="${s.sessionId}">delete</button>
      </span>
    `;
    row.addEventListener('click', (e) => {
      if (e.target.classList.contains('session-delete')) return;
      switchToSession(s.sessionId);
      showPage('chat');
    });
    list.appendChild(row);
  });

  list.querySelectorAll('.session-delete').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const ok = await confirmDialog('Delete this session?', 'This cannot be undone.');
      if (!ok) return;
      try {
        await apiSend(`${API}/sessions/${btn.dataset.id}`, 'DELETE');
      } catch (err) {
        showToast("Couldn't delete that session — try again.", 'danger');
        return;
      }
      if (btn.dataset.id === currentSessionId) switchToSession(crypto.randomUUID());
      loadSessionsList();
    });
  });
}

// ================================================================
// AI MODELS -- a dashboard of the services behind chat, voice and images
// ================================================================
// What GET /ai/status reports (backend services/ai/statusService.js): each
// provider's keys (masked -- the page never gets a whole key), models and
// limits, and how they've done since the server last started. "Check keys"
// asks each provider about its keys without using any quota (it runs by
// itself the first time the page opens after a restart); "Test" sends one
// tiny prompt, which uses one request of that provider's quota.
//
// Top to bottom: what's answering now and the order chat tries providers
// in, a row of headline numbers, then a card per provider with a tile for
// every key (its limits as meters) and every model. A status is always an
// icon plus a word, never color alone, and every meter writes its numbers
// out beside the bar.

const AI_TYPE_TITLES = { text: 'Text', vision: 'Images', audio: 'Speech to text' };
const AI_MODEL_GROUPS = { text: 'Text models', vision: 'Image models', audio: 'Speech-to-text models' };
const AI_ROLES = { text: 'chat', vision: 'images', audio: 'voice' };
// Every state the page shows: its tone (ok / warn / bad / muted), icon and words.
const AI_STATES = {
  working: { tone: 'ok', icon: 'check', label: 'Working' },
  verified: { tone: 'ok', icon: 'check', label: 'Key OK' },
  reachable: { tone: 'muted', icon: 'circle', label: 'Reachable' },
  unused: { tone: 'muted', icon: 'circle', label: 'Not used yet' },
  unknown: { tone: 'muted', icon: 'circle', label: 'Not tried' },
  'no-keys': { tone: 'muted', icon: 'circle', label: 'No key set' },
  cooldown: { tone: 'warn', icon: 'clock', label: 'Cooling down' },
  missing: { tone: 'warn', icon: 'alert', label: 'Not offered' },
  error: { tone: 'bad', icon: 'alert', label: 'Error' },
  failing: { tone: 'bad', icon: 'x', label: 'Failing' },
  invalid: { tone: 'bad', icon: 'ban', label: 'Rejected' },
  down: { tone: 'bad', icon: 'ban', label: 'Unavailable' },
};
// A key serves several types; its tile leads with the state that matters most.
const AI_KEY_PRIORITY = ['invalid', 'cooldown', 'working', 'error', 'verified', 'reachable', 'unused'];
const AI_PROBLEM_KEYS = ['invalid', 'cooldown', 'error'];
const AI_PROBLEM_MODELS = ['failing', 'missing'];
// What Groq's rate-limit headers count (its docs): requests per day, tokens per minute.
const AI_LIMIT_WINDOWS = { groq: { requests: 'per day', tokens: 'per minute' } };
const AI_POLL_MS = 15000; // while the page is open: the meters and "last answered" stay current

let aiStatus = null;
let aiChainResult = null;
let aiProviderFilter = 'all';
let aiProblemsOnly = false;
let aiBusy = 0; // checks and tests in flight -- the background refresh waits for them
let aiPollTimer = null;
let aiAutoChecked = false;
const aiTestResults = new Map(); // "provider:type:model" -> the last Test's result

function aiAgo(ms) {
  return ms && Date.now() - ms < 45000 ? 'just now' : timeAgo(ms);
}

function aiNum(n) {
  return Number(n).toLocaleString();
}

function aiState(state) {
  return AI_STATES[state] || AI_STATES.unknown;
}

function aiProviderLabel(name) {
  const p = aiStatus && aiStatus.providers.find((x) => x.name === name);
  return p ? p.label : name;
}

// A status badge: icon + word. With `text`, the word is replaced (e.g. a
// provider's name) and the state is still read out to screen readers.
function aiBadge(state, text = null) {
  const s = aiState(state);
  const words = text == null ? escapeHtml(s.label) : `${escapeHtml(text)}<span class="sr-only">: ${escapeHtml(s.label)}</span>`;
  return `<span class="ai-badge tone-${s.tone}" data-icon="${s.icon}"${text == null ? '' : ` title="${escapeHtml(s.label)}"`}>${words}</span>`;
}

// A one-line message under a tile's numbers; long ones stop at three lines,
// with the whole text on hover.
function aiMsgHtml(tone, text) {
  return `<div class="ai-msg ${tone}" title="${escapeHtml(text)}">${escapeHtml(text)}</div>`;
}

// "2m59.56s" -> "resets in 2m59s"; an epoch timestamp -> "resets at 14:05".
function aiResetText(reset) {
  if (reset == null || reset === '') return '';
  if (/^\d{10,13}$/.test(String(reset))) {
    const ms = String(reset).length === 13 ? Number(reset) : Number(reset) * 1000;
    return `resets at ${fmtBlockTime(new Date(ms).toISOString())}`;
  }
  return `resets in ${String(reset).replace(/(\d+)\.\d+s/, '$1s')}`;
}

// "groq (qwen/x) The model … does not exist" -> "The model … does not
// exist": the tile already says which provider and model it is.
function aiCleanError(provider, text) {
  const raw = String(text || '');
  const name = String(provider).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cleaned = raw
    .replace(new RegExp(`^${name}\\s*(\\([^)]*\\))?\\s*`, 'i'), '')
    .replace(/^(vision )?request failed:?\s*/i, '')
    .trim();
  return cleaned || raw;
}

// "HTTP 404 · The model … does not exist" -- the status only when the
// message doesn't already say it. A 429 is temporary, so it's a warning.
function aiErrorHtml(provider, status, message, { prefix = '', suffix = '' } = {}) {
  const text = aiCleanError(provider, message);
  const line = status && !text.includes(String(status)) ? `HTTP ${status} · ${text}` : text;
  return aiMsgHtml(status === 429 ? 'warn' : 'bad', `${prefix}${line}${suffix}`);
}

// Model ids may break after a "/" rather than mid-word.
function aiModelIdHtml(id) {
  return String(id).split('/').map(escapeHtml).join('/<wbr>');
}

function aiMeterLevel(frac) {
  return frac >= 0.85 ? 'bad' : frac >= 0.6 ? 'warn' : 'ok';
}

function aiMeterBar(frac, used) {
  const width = used > 0 ? `max(3px, ${(frac * 100).toFixed(1)}%)` : '0';
  return `<div class="ai-meter-track" aria-hidden="true"><div class="ai-meter-fill" style="width:${width}"></div></div>`;
}

// One limit as a meter: the fill is what's used and its color the severity
// (violet, amber from 60%, red from 85%), on a track tinted the same hue.
// The numbers are written out above the bar, which is hidden from screen
// readers as decoration.
function aiMeterHtml({ label, used, limit, note = '', format = aiNum }) {
  const frac = limit > 0 ? Math.min(1, Math.max(0, used / limit)) : 0;
  return `
    <div class="ai-meter level-${aiMeterLevel(frac)}">
      <div class="ai-meter-top">
        <span class="ai-meter-label">${escapeHtml(label)}</span>
        <span class="ai-meter-value">${escapeHtml(format(used))} / ${escapeHtml(format(limit))}</span>
      </div>
      ${aiMeterBar(frac, used)}
      ${note ? `<div class="ai-meter-note">${escapeHtml(note)}</div>` : ''}
    </div>`;
}

// What the provider's own rate-limit headers said on its last answer.
function aiProviderLimitMeters(provider, limits) {
  if (!limits) return '';
  const windows = AI_LIMIT_WINDOWS[provider] || {};
  const who = aiProviderLabel(provider);
  const asOf = `as of ${aiAgo(limits.at)}`;
  const one = (what, l, window) => {
    if (!l) return '';
    const limit = Number(l.limit);
    const remaining = Number(l.remaining);
    const reset = l.reset ? aiResetText(l.reset) : '';
    if (!Number.isFinite(limit) || limit <= 0 || !Number.isFinite(remaining)) {
      return Number.isFinite(remaining)
        ? `<div class="ai-meter-note">${escapeHtml([`${what} · ${who}: ${aiNum(remaining)} left`, reset].filter(Boolean).join(' · '))}</div>`
        : '';
    }
    return aiMeterHtml({
      label: `${what}${window ? ` ${window}` : ''} · ${who}`,
      used: Math.max(0, limit - remaining),
      limit,
      note: [`${aiNum(remaining)} left`, reset, asOf].filter(Boolean).join(' · '),
    });
  };
  return [
    one('Requests', limits.requests, windows.requests),
    one('Tokens', limits.tokens, windows.tokens),
    limits.retryAfter ? `<div class="ai-meter-note">${escapeHtml(`${who} asked to wait ${limits.retryAfter} s (${asOf})`)}</div>` : '',
  ].join('');
}

// OpenRouter's account details, from Check keys: plan, spend, credit limit.
function aiAccountHtml(account) {
  if (!account) return '';
  const money = (n) => `$${Number(n).toFixed(2)}`;
  const chips = [];
  if (account.isFreeTier != null) chips.push(account.isFreeTier ? 'Free tier' : 'Credits bought');
  if (account.usage != null) chips.push(`${money(account.usage)} spent${account.usageDaily != null ? ` · ${money(account.usageDaily)} today` : ''}`);
  if (account.limit == null) chips.push('No credit limit');
  const meter = account.limit != null && account.limitRemaining != null
    ? aiMeterHtml({
      label: 'Credit · OpenRouter',
      used: Math.max(0, account.limit - account.limitRemaining),
      limit: account.limit,
      format: money,
      note: `${money(account.limitRemaining)} left`,
    })
    : '';
  return `${chips.length ? `<div class="ai-chips">${chips.map((c) => `<span>${escapeHtml(c)}</span>`).join('')}</div>` : ''}${meter}`;
}

// One tile per key. A key is the same string for every type its provider
// uses it for (text, images, voice), each with its own state and limits.
function aiKeyTiles(p) {
  const tiles = [];
  for (let index = 0; index < p.keyCount; index += 1) {
    const uses = p.sections.filter((s) => s.keys[index]).map((s) => ({ section: s, key: s.keys[index] }));
    if (!uses.length) continue;
    const states = uses.map((u) => u.key.state);
    const checked = uses.find((u) => u.key.check);
    tiles.push({
      index,
      masked: uses[0].key.masked,
      uses,
      state: AI_KEY_PRIORITY.find((s) => states.includes(s)) || 'unused',
      check: checked ? checked.key.check : null,
    });
  }
  return tiles;
}

function aiKeyTileHtml(p, tile) {
  const several = tile.uses.length > 1;
  const lastOk = Math.max(0, ...tile.uses.map((u) => u.key.lastOkAt || 0));
  const sub = [`Key ${tile.index + 1}`, tile.uses.map((u) => AI_TYPE_TITLES[u.section.type]).join(', ')];
  if (lastOk) sub.push(`worked ${aiAgo(lastOk)}`);
  const c = tile.check;
  const uses = tile.uses
    .map(({ section, key }) => {
      const cooling = key.state === 'cooldown' && key.cooldownUntil;
      // A key check's own failure is shown once, on the Check line below.
      const recent = key.lastError && (!key.lastOkAt || key.lastErrorAt > key.lastOkAt) && !(c && key.lastError === c.detail);
      const error = recent ? aiErrorHtml(p.name, key.lastHttpStatus, key.lastError, { suffix: ` (${aiAgo(key.lastErrorAt)})` }) : '';
      return `
        <div class="ai-key-use">
          ${several ? `<div class="ai-key-use-title">${escapeHtml(AI_TYPE_TITLES[section.type])}</div>` : ''}
          ${aiMeterHtml({
            label: 'This minute · app limit',
            used: key.requestsLastMinute,
            limit: section.rateLimit.requestsPerMinute,
            note: cooling ? `Paused after a 429 until ${fmtBlockTime(new Date(key.cooldownUntil).toISOString())}` : '',
          })}
          ${aiProviderLimitMeters(p.name, key.limits)}
          ${error}
        </div>`;
    })
    .join('');
  const checkTone = !c ? '' : c.ok ? (c.proven ? 'ok' : 'muted') : c.httpStatus === 429 ? 'warn' : 'bad';
  const check = c ? aiMsgHtml(checkTone, `Check: ${c.detail} (${aiAgo(c.at)})`) : '';
  return `
    <li class="ai-tile tone-${aiState(tile.state).tone}">
      <div class="ai-tile-head">
        <span class="ai-tile-icon" data-icon="key"></span>
        <code class="ai-key-id">${escapeHtml(tile.masked)}</code>
        ${aiBadge(tile.state)}
      </div>
      <div class="ai-tile-sub">${escapeHtml(sub.join(' · '))}</div>
      ${uses}
      ${check}
      ${c ? aiAccountHtml(c.account) : ''}
    </li>`;
}

function aiModelTileHtml(p, section, m, order) {
  const key = `${p.name}:${section.type}:${m.id}`;
  const test = aiTestResults.get(key);
  const state = AI_STATES[m.state] ? m.state : 'unknown';
  const when = m.state === 'working' ? `Answered ${aiAgo(m.lastOkAt)}`
    : m.state === 'failing' ? `Failed ${aiAgo(m.lastErrorAt)}`
      : m.state === 'missing' ? 'Not in the provider’s model list'
        : m.listed ? 'In the provider’s list · not tried yet' : 'Not tried yet';
  const counts = m.okCount || m.errorCount ? `${m.okCount} ok · ${m.errorCount} failed` : '';
  const latency = m.state === 'working' && m.lastMs != null ? `${(m.lastMs / 1000).toFixed(1)} s` : '';
  const error = m.state === 'failing' && m.lastError ? aiErrorHtml(p.name, m.lastHttpStatus, m.lastError) : '';
  const testLine = !test ? ''
    : test.ok ? aiMsgHtml('ok', `Test ${aiAgo(test.at)}: answered in ${(test.ms / 1000).toFixed(1)} s`)
      : aiErrorHtml(p.name, test.httpStatus, test.error || 'No answer', { prefix: `Test ${aiAgo(test.at)}: ` });
  return `
    <li class="ai-tile tone-${aiState(state).tone}">
      <div class="ai-tile-head">
        <span class="ai-tile-order" title="Tried ${order === 1 ? 'first' : `#${order}`} on each key">#${order}</span>
        <code class="ai-model-id">${aiModelIdHtml(m.id)}</code>
      </div>
      <div class="ai-tile-status">
        ${aiBadge(state)}
        ${latency ? `<span class="ai-figure" title="How long its last answer took">${latency}</span>` : ''}
      </div>
      <div class="ai-tile-sub">${escapeHtml([when, counts].filter(Boolean).join(' · '))}</div>
      ${error}${testLine}
      ${section.testable ? `<button type="button" class="btn btn-secondary btn-sm ai-test-btn" data-ai-test="${escapeHtml(key)}" aria-label="Test ${escapeHtml(m.id)}">Test</button>` : ''}
    </li>`;
}

function aiProviderState(p) {
  const states = p.sections.map((s) => s.state);
  for (const s of ['working', 'failing', 'down', 'unknown']) if (states.includes(s)) return s;
  return 'no-keys';
}

function aiProblemCount(p) {
  return (
    aiKeyTiles(p).filter((t) => AI_PROBLEM_KEYS.includes(t.state)).length +
    p.sections.reduce((n, s) => n + s.models.filter((m) => AI_PROBLEM_MODELS.includes(m.state)).length, 0)
  );
}

// A status breakdown as one stacked bar -- status colors, a 2px gap between
// segments -- and a legend with every count written out.
function aiStackHtml(parts) {
  const shown = parts.filter((x) => x.count > 0);
  const bar = shown.length
    ? `<div class="ai-stack" aria-hidden="true">${shown.map((x) => `<span class="ai-stack-seg tone-${x.tone}" style="flex-grow:${x.count}" title="${escapeHtml(`${x.count} ${x.label}`)}"></span>`).join('')}</div>`
    : '<div class="ai-stack is-empty" aria-hidden="true"></div>';
  const legend = `<ul class="ai-legend">${shown.map((x) => `<li><span class="ai-legend-key tone-${x.tone}" aria-hidden="true"></span>${x.count} ${escapeHtml(x.label)}</li>`).join('')}</ul>`;
  return bar + legend;
}

function aiKpiHtml({ label, value, of = null, unit = '', viz = '', sub = '' }) {
  return `
    <div class="ai-kpi">
      <div class="ai-kpi-label">${escapeHtml(label)}</div>
      <div class="ai-kpi-value">${escapeHtml(String(value))}${of != null ? `<span class="ai-kpi-of"> of ${escapeHtml(String(of))}</span>` : ''}${unit ? `<span class="ai-kpi-of"> ${escapeHtml(unit)}</span>` : ''}</div>
      ${viz}
      ${sub ? `<div class="ai-kpi-sub">${escapeHtml(sub)}</div>` : ''}
    </div>`;
}

// The one limit with the least room left, across every key and type: the
// app's own per-minute limit, and whatever the providers reported.
function aiTightestLimit() {
  let best = null;
  const consider = (c) => {
    if (!(c.limit > 0)) return;
    const frac = Math.min(1, Math.max(0, c.used / c.limit));
    if (!best || frac > best.frac) best = { ...c, frac };
  };
  for (const p of aiStatus.providers) {
    const windows = AI_LIMIT_WINDOWS[p.name] || {};
    for (const s of p.sections) {
      for (const k of s.keys) {
        const base = { provider: p, masked: k.masked };
        consider({ ...base, what: `${AI_TYPE_TITLES[s.type].toLowerCase()} requests this minute`, used: k.requestsLastMinute, limit: s.rateLimit.requestsPerMinute });
        for (const kind of ['requests', 'tokens']) {
          const l = k.limits && k.limits[kind];
          if (!l) continue;
          const limit = Number(l.limit);
          const remaining = Number(l.remaining);
          if (!Number.isFinite(limit) || !Number.isFinite(remaining)) continue;
          consider({ ...base, what: `${kind}${windows[kind] ? ` ${windows[kind]}` : ''} (${p.label}’s limit)`, used: Math.max(0, limit - remaining), limit, reset: l.reset });
        }
      }
    }
  }
  return best;
}

function aiKpisHtml() {
  const { providers } = aiStatus;
  const count = (states, list) => states.filter((s) => list.includes(s)).length;

  const pStates = providers.map(aiProviderState);
  const pOk = count(pStates, ['working']);
  const kStates = providers.flatMap((p) => aiKeyTiles(p).map((t) => t.state));
  const kOk = count(kStates, ['working', 'verified']);
  const mStates = providers.flatMap((p) => p.sections.flatMap((s) => s.models.map((m) => m.state)));
  const mOk = count(mStates, ['working']);
  const tight = aiTightestLimit();
  const limitUsed = tight && tight.used > 0;

  return `
    <div class="ai-kpis">
      ${aiKpiHtml({
        label: 'Providers working',
        value: pOk,
        of: providers.length,
        viz: aiStackHtml([
          { tone: 'ok', label: 'working', count: pOk },
          { tone: 'bad', label: 'failing', count: count(pStates, ['failing', 'down']) },
          { tone: 'muted', label: 'not tried', count: count(pStates, ['unknown', 'no-keys']) },
        ]),
      })}
      ${aiKpiHtml({
        label: 'API keys OK',
        value: kOk,
        of: kStates.length,
        viz: aiStackHtml([
          { tone: 'ok', label: 'OK', count: kOk },
          { tone: 'warn', label: 'cooling down', count: count(kStates, ['cooldown']) },
          { tone: 'bad', label: 'rejected or erroring', count: count(kStates, ['invalid', 'error']) },
          { tone: 'muted', label: 'not confirmed', count: count(kStates, ['reachable', 'unused']) },
        ]),
      })}
      ${aiKpiHtml({
        label: 'Models working',
        value: mOk,
        of: mStates.length,
        viz: aiStackHtml([
          { tone: 'ok', label: 'working', count: mOk },
          { tone: 'bad', label: 'failing', count: count(mStates, ['failing']) },
          { tone: 'warn', label: 'not offered', count: count(mStates, ['missing']) },
          { tone: 'muted', label: 'not tried', count: count(mStates, ['unknown']) },
        ]),
      })}
      ${aiKpiHtml({
        label: 'Closest to a limit',
        value: limitUsed ? `${Math.round(tight.frac * 100)}%` : '0%',
        unit: 'used',
        viz: `<div class="ai-meter level-${limitUsed ? aiMeterLevel(tight.frac) : 'ok'}">${aiMeterBar(limitUsed ? tight.frac : 0, limitUsed ? tight.used : 0)}</div>`,
        sub: limitUsed
          ? `${tight.provider.label} ${tight.masked} · ${tight.what}: ${aiNum(tight.used)} of ${aiNum(tight.limit)}${tight.reset ? ` · ${aiResetText(tight.reset)}` : ''}`
          : 'Nothing used in the last minute — every limit has room.',
      })}
    </div>`;
}

function aiServiceHtml(type, icon, label) {
  const a = aiStatus.lastAnswers[type];
  return `
    <li class="ai-service${a ? ' tone-ok' : ''}">
      <span class="ai-service-icon" data-icon="${icon}"></span>
      <div class="ai-service-body">
        <div class="ai-service-label">${escapeHtml(label)}</div>
        ${a
          ? `<div class="ai-service-value">${escapeHtml(aiProviderLabel(a.provider))}</div>
             <div class="ai-service-sub"><code>${aiModelIdHtml(a.model)}</code> · ${escapeHtml(aiAgo(a.at))}</div>`
          : '<div class="ai-service-value is-empty">Nothing yet</div><div class="ai-service-sub">Hasn’t answered since the server started</div>'}
      </div>
    </li>`;
}

// The order chat tries providers in, each with how it's doing.
function aiChainHtml() {
  const steps = aiStatus.order.text.map((name, i) => {
    const p = aiStatus.providers.find((x) => x.name === name);
    const s = p && p.sections.find((x) => x.type === 'text');
    const arrow = i ? '<span class="ai-chain-arrow" aria-hidden="true">→</span>' : '';
    return `<li>${arrow}${aiBadge(s ? s.state : 'unknown', `${i + 1}. ${p ? p.label : name}`)}</li>`;
  });
  return `
    <div class="ai-chain-wrap">
      <span class="ai-chain-label" id="aiChainLabel">Chat tries, in order</span>
      <ol class="ai-chain" aria-labelledby="aiChainLabel">${steps.join('')}</ol>
    </div>`;
}

function aiNowHtml() {
  const nothingYet = !Object.keys(aiStatus.lastAnswers).length && aiStatus.providers.every((p) => aiKeyTiles(p).every((t) => t.state === 'unused'));
  const chain = aiChainResult
    ? aiMsgHtml(aiChainResult.ok ? 'ok' : 'bad', aiChainResult.ok
      ? `Test chat now (${aiAgo(aiChainResult.at)}): ${aiProviderLabel(aiChainResult.provider)} · ${aiChainResult.model} answered in ${(aiChainResult.ms / 1000).toFixed(1)} s`
      : `Test chat now (${aiAgo(aiChainResult.at)}): no provider answered — ${aiChainResult.error}`)
    : '';
  return `
    <section class="card ai-now" aria-labelledby="aiNowTitle">
      <h2 class="ai-now-title" id="aiNowTitle">Answering now</h2>
      <ul class="ai-services">
        ${aiServiceHtml('text', 'chat', 'Chat & planning')}
        ${aiServiceHtml('audio', 'mic', 'Voice (speech to text)')}
        ${aiServiceHtml('vision', 'image', 'Images')}
      </ul>
      ${aiChainHtml()}
      ${chain}
      ${nothingYet ? aiMsgHtml('muted', 'Nothing has been used or checked since the server started. Check keys shows which keys work (no quota); Test chat now shows which model answers.') : ''}
    </section>`;
}

function aiTabsHtml() {
  const tab = (value, inner) =>
    `<button type="button" class="filter-tab${aiProviderFilter === value ? ' active' : ''}" data-ai-provider="${escapeHtml(value)}">${inner}</button>`;
  return [
    tab('all', 'All providers'),
    ...aiStatus.providers.map((p) => {
      const problems = aiProblemCount(p);
      return tab(
        p.name,
        `<span class="ai-tab-dot tone-${aiState(aiProviderState(p)).tone}" aria-hidden="true"></span>${escapeHtml(p.label)}${problems
          ? `<span class="ai-tab-count">${problems}<span class="sr-only"> problem${problems === 1 ? '' : 's'}</span></span>`
          : ''}`
      );
    }),
  ].join('');
}

function aiProviderHtml(p) {
  let keyTiles = aiKeyTiles(p);
  if (aiProblemsOnly) keyTiles = keyTiles.filter((t) => AI_PROBLEM_KEYS.includes(t.state));
  const roles = p.sections
    .filter((s) => s.priority)
    .map((s) => (s.prioritySize === 1 ? `the only one for ${AI_ROLES[s.type]}` : `#${s.priority} of ${s.prioritySize} for ${AI_ROLES[s.type]}`));
  const modelTotal = p.sections.reduce((n, s) => n + s.models.length, 0);
  const meta = [...roles, `${p.keyCount} key${p.keyCount === 1 ? '' : 's'}`, `${modelTotal} model${modelTotal === 1 ? '' : 's'}`].join(' · ');
  const text = p.sections.find((s) => s.type === 'text' && s.testable);
  const testAll = !aiProblemsOnly && text && text.keys.length && text.models.length > 1
    ? `<button type="button" class="btn btn-ghost btn-sm" data-ai-test-all="${escapeHtml(`${p.name}:text`)}">Test all text models (${text.models.length} requests)</button>`
    : '';
  const keys = !p.keyCount
    ? `<p class="ai-empty-note">No key is set for ${escapeHtml(p.label)} — add one to the backend’s environment to use it.</p>`
    : keyTiles.length
      ? `<div class="ai-group">
          <h3 class="ai-group-title">API keys <span class="ai-group-note">${keyTiles.length}</span></h3>
          <ul class="ai-tile-grid keys">${keyTiles.map((t) => aiKeyTileHtml(p, t)).join('')}</ul>
        </div>`
      : '';
  const models = p.sections
    .map((s) => {
      let list = s.models.map((m, i) => ({ m, order: i + 1 }));
      if (aiProblemsOnly) list = list.filter(({ m }) => AI_PROBLEM_MODELS.includes(m.state));
      if (!list.length) return '';
      return `
        <div class="ai-group">
          <h3 class="ai-group-title">${escapeHtml(AI_MODEL_GROUPS[s.type] || s.type)} <span class="ai-group-note">${list.length}${aiProblemsOnly ? '' : ' · tried in this order'}</span></h3>
          <ul class="ai-tile-grid models">${list.map(({ m, order }) => aiModelTileHtml(p, s, m, order)).join('')}</ul>
        </div>`;
    })
    .join('');
  return `
    <section class="card ai-provider" aria-labelledby="ai-${escapeHtml(p.name)}">
      <div class="ai-provider-head">
        <h2 id="ai-${escapeHtml(p.name)}">${escapeHtml(p.label)}</h2>
        ${aiBadge(aiProviderState(p))}
        <span class="ai-provider-meta">${escapeHtml(meta)}</span>
        ${testAll}
      </div>
      ${keys}
      ${models}
    </section>`;
}

// The selector that finds a re-rendered control again, so a refresh never
// drops keyboard focus.
function aiFocusSelector(el) {
  for (const [prop, attr] of [['aiTest', 'data-ai-test'], ['aiTestAll', 'data-ai-test-all'], ['aiProvider', 'data-ai-provider']]) {
    if (el.dataset && el.dataset[prop]) return `[${attr}="${CSS.escape(el.dataset[prop])}"]`;
  }
  return el.id ? `#${CSS.escape(el.id)}` : null;
}

function renderAiStatus() {
  const page = document.getElementById('page-ai');
  const active = document.activeElement;
  const focusSelector = active && page.contains(active) ? aiFocusSelector(active) : null;

  document.getElementById('aiOverview').innerHTML = aiNowHtml() + aiKpisHtml();
  document.getElementById('aiFilterBar').classList.remove('hidden');
  document.getElementById('aiProviderTabs').innerHTML = aiTabsHtml();
  document.getElementById('aiProblemsToggle').classList.toggle('on', aiProblemsOnly);
  const shown = aiStatus.providers.filter(
    (p) => (aiProviderFilter === 'all' || p.name === aiProviderFilter) && (!aiProblemsOnly || aiProblemCount(p) > 0)
  );
  document.getElementById('aiProviders').innerHTML = shown.length
    ? shown.map(aiProviderHtml).join('')
    : emptyStateHtml({
      icon: 'checkCircle',
      title: 'No problems',
      message: 'Every key and model that has been used or checked is fine. Check keys or Test to look again.',
    });
  document.getElementById('aiFootnote').textContent =
    `Live since the server started ${aiAgo(aiStatus.startedAt)}, and it starts over when the server restarts (the free server sleeps when idle). ` +
    'Keys are shown masked. "App limit" is the app’s own per-key limit (providerConfig.js); provider limits are what the provider reported on its last answer.';
  renderIcons(page);
  if (focusSelector) {
    const el = page.querySelector(focusSelector);
    if (el) el.focus({ preventScroll: true });
  }
}

async function loadAiStatusPage({ quiet = false } = {}) {
  const dash = document.getElementById('aiDash');
  // A reload keeps the last render (dimmed) rather than flashing empty.
  if (aiStatus && !quiet) dash.classList.add('is-refreshing');
  if (!aiStatus) document.getElementById('aiOverview').innerHTML = '<p class="ai-loading">Loading…</p>';
  try {
    aiStatus = await apiGet(`${API}/ai/status`);
  } catch (err) {
    dash.classList.remove('is-refreshing');
    if (quiet && aiStatus) return; // a background refresh: keep what's on screen
    aiStatus = null;
    document.getElementById('aiOverview').innerHTML = emptyStateHtml({
      icon: 'alert',
      title: "Couldn't load the AI status",
      message: /failed with 404/.test(err.message) ? 'The backend doesn’t have this page yet — redeploy it.' : 'Check that the backend is running, then refresh.',
    });
    renderIcons(document.getElementById('aiOverview'));
    document.getElementById('aiFilterBar').classList.add('hidden');
    document.getElementById('aiProviders').innerHTML = '';
    document.getElementById('aiFootnote').textContent = '';
    return;
  }
  dash.classList.remove('is-refreshing');
  renderAiStatus();
  startAiPolling();
  // First visit since the server started: check the keys once by itself --
  // it uses no quota, and turns "not used yet" into a real answer.
  const checkedAny = aiStatus.providers.some((p) => aiKeyTiles(p).some((t) => t.check));
  if (!aiAutoChecked && !checkedAny) {
    aiAutoChecked = true;
    runAiCheck({ auto: true });
  }
}

function startAiPolling() {
  if (aiPollTimer) return;
  aiPollTimer = setInterval(() => {
    if (!document.hidden && currentPageName() === 'ai' && !aiBusy) loadAiStatusPage({ quiet: true });
  }, AI_POLL_MS);
}

async function runAiTest(key) {
  const [provider, type, ...rest] = key.split(':');
  const model = rest.join(':'); // model ids can contain ':' (e.g. ":free")
  let result;
  try {
    result = await apiSend(`${API}/ai/test`, 'POST', { provider, type, model });
  } catch (err) {
    result = { ok: false, error: err.serverError || "Couldn't run the test." };
  }
  aiTestResults.set(key, { ...result, at: Date.now() });
  return result;
}

// Runs `work` with the page's background refresh held off, and the button
// showing `busyLabel` meanwhile.
async function aiWithBusy(button, busyLabel, work) {
  if (button.disabled) return;
  aiBusy += 1;
  const label = button.querySelector('.btn-label') || button;
  const before = label.textContent;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  label.textContent = busyLabel;
  try {
    await work();
  } finally {
    aiBusy -= 1;
    // Usually re-rendered by now; if not, put it back as it was.
    if (document.contains(button)) {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      label.textContent = before;
    }
  }
}

async function runAiCheck({ auto = false } = {}) {
  const button = document.getElementById('aiCheckBtn');
  await aiWithBusy(button, 'Checking…', async () => {
    try {
      aiStatus = await apiSend(`${API}/ai/check`, 'POST');
    } catch (err) {
      if (!auto) showToast(err.serverError || "Couldn't check the keys — try again.", 'danger');
      return;
    }
    if (currentPageName() === 'ai') renderAiStatus();
    if (auto) return;
    const checks = aiStatus.providers.flatMap((p) => aiKeyTiles(p).map((t) => t.check).filter(Boolean));
    const ok = checks.filter((c) => c.ok && c.proven).length;
    const reachable = checks.filter((c) => c.ok && !c.proven).length;
    const bad = checks.length - ok - reachable;
    showToast(`Checked ${checks.length} key${checks.length === 1 ? '' : 's'}: ${ok} OK${reachable ? `, ${reachable} reachable` : ''}${bad ? `, ${bad} with a problem` : ''}.`);
  });
}

document.getElementById('aiProviders').addEventListener('click', (e) => {
  const one = e.target.closest('[data-ai-test]');
  const all = e.target.closest('[data-ai-test-all]');
  if (one) {
    const key = one.dataset.aiTest;
    const model = key.split(':').slice(2).join(':');
    aiWithBusy(one, 'Testing…', async () => {
      const result = await runAiTest(key);
      showToast(result.ok ? `${model} answered in ${(result.ms / 1000).toFixed(1)} s.` : `${model} failed: ${aiCleanError(key.split(':')[0], result.error || 'no answer')}`, result.ok ? undefined : 'danger');
      await loadAiStatusPage();
    });
  } else if (all) {
    const [provider, type] = all.dataset.aiTestAll.split(':');
    aiWithBusy(all, 'Testing…', async () => {
      const section = aiStatus.providers.find((p) => p.name === provider).sections.find((s) => s.type === type);
      let ok = 0;
      for (const m of section.models) {
        if ((await runAiTest(`${provider}:${type}:${m.id}`)).ok) ok += 1; // one at a time: easy on the rate limit
      }
      showToast(`${aiProviderLabel(provider)}: ${ok} of ${section.models.length} models answered.`, ok ? undefined : 'danger');
      await loadAiStatusPage();
    });
  }
});

document.getElementById('aiProviderTabs').addEventListener('click', (e) => {
  const tab = e.target.closest('[data-ai-provider]');
  if (!tab || !aiStatus) return;
  aiProviderFilter = tab.dataset.aiProvider;
  renderAiStatus();
});

document.getElementById('aiProblemsToggle').addEventListener('click', () => {
  aiProblemsOnly = !aiProblemsOnly;
  if (aiStatus) renderAiStatus();
  else document.getElementById('aiProblemsToggle').classList.toggle('on', aiProblemsOnly);
});

document.getElementById('aiCheckBtn').addEventListener('click', () => runAiCheck());

document.getElementById('aiTestChainBtn').addEventListener('click', (e) => {
  aiWithBusy(e.currentTarget, 'Testing…', async () => {
    try {
      aiChainResult = { ...(await apiSend(`${API}/ai/test-chain`, 'POST')), at: Date.now() };
    } catch (err) {
      aiChainResult = { ok: false, error: err.serverError || "Couldn't run the test.", at: Date.now() };
    }
    showToast(aiChainResult.ok
      ? `Chat answered by ${aiProviderLabel(aiChainResult.provider)} · ${aiChainResult.model}.`
      : 'No provider answered the test.', aiChainResult.ok ? undefined : 'danger');
    await loadAiStatusPage();
  });
});

// ================================================================
// CHAT
// ================================================================

const feedEl = document.getElementById('feed');
const chatScrollEl = document.getElementById('chatScroll');
const renderedIds = new Set();

async function fetchFeedSources(sessionId) {
  const [messages, notifications] = await Promise.all([
    apiGet(`${API}/messages?sessionId=${encodeURIComponent(sessionId)}`),
    apiGet(`${API}/notifications?sessionId=${encodeURIComponent(sessionId)}`),
  ]);
  return { messages, notifications };
}

function buildTimeline(messages, notifications) {
  const items = [];
  messages.forEach((m) => items.push({ id: `msg:${m._id}`, ts: m.createdAt, kind: 'user', text: m.rawText }));
  notifications.forEach((n) => {
    if (n.type === 'assistant_reply' || n.type === 'clarification') {
      items.push({ id: `notif:${n._id}`, ts: n.createdAt, kind: 'assistant', text: n.title });
    } else {
      items.push({ id: `notif:${n._id}`, ts: n.createdAt, kind: 'system', text: n.body || n.title });
    }
  });
  return items.sort((a, b) => new Date(a.ts) - new Date(b.ts));
}

// ---------- Scroll behaviour (messaging-app style) ----------
// New messages only pull the view down if you're already at (or near) the
// bottom. If you've scrolled up to read history, the view stays put and a
// "jump to latest" button counts what arrived. Sending a message always
// jumps to the bottom so you see what you sent.

const NEAR_BOTTOM_PX = 120;
const jumpBtn = document.getElementById('jumpToLatestBtn');
const jumpCountEl = document.getElementById('jumpCount');
let unseenCount = 0;

function isNearBottom() {
  return chatScrollEl.scrollHeight - chatScrollEl.scrollTop - chatScrollEl.clientHeight < NEAR_BOTTOM_PX;
}

// Smooth-scrolling through a long history is slow, so from far up it jumps
// most of the way instantly and only animates the last stretch.
function scrollToBottom(smooth) {
  const bottom = chatScrollEl.scrollHeight - chatScrollEl.clientHeight;
  const glide = chatScrollEl.clientHeight;
  if (smooth && bottom - chatScrollEl.scrollTop > glide) chatScrollEl.scrollTop = bottom - glide;
  chatScrollEl.scrollTo({ top: chatScrollEl.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  unseenCount = 0;
  updateJumpButton();
}

function updateJumpButton() {
  const show = !isNearBottom();
  jumpBtn.classList.toggle('hidden', !show);
  jumpCountEl.textContent = show && unseenCount ? String(unseenCount) : '';
}

chatScrollEl.addEventListener('scroll', () => {
  if (isNearBottom()) unseenCount = 0;
  updateJumpButton();
});
jumpBtn.addEventListener('click', () => scrollToBottom(true));

// The typing indicator always stays the last thing in the feed.
function appendToFeed(el) {
  const typing = feedEl.querySelector('.typing-indicator');
  feedEl.insertBefore(el, typing || null);
}

function showTypingIndicator() {
  if (feedEl.querySelector('.typing-indicator')) return;
  const el = document.createElement('div');
  el.className = 'typing-indicator';
  el.innerHTML = '<span></span><span></span><span></span>';
  feedEl.appendChild(el);
}
function hideTypingIndicator() {
  const el = feedEl.querySelector('.typing-indicator');
  if (el) el.remove();
}

// Shows the sent message immediately, before the server round-trip, the way
// chat apps do. It's swapped for the real message when that arrives.
function addPendingUserBubble(text) {
  const emptyState = feedEl.querySelector('.empty-feed');
  if (emptyState) emptyState.remove();
  const el = document.createElement('div');
  el.className = 'bubble user pending animate-in';
  el.textContent = text;
  appendToFeed(el);
}

function renderItem(item, animate) {
  if (renderedIds.has(item.id)) return false;
  renderedIds.add(item.id);
  const emptyState = feedEl.querySelector('.empty-feed');
  if (emptyState) emptyState.remove();

  const el = document.createElement('div');
  el.className = item.kind === 'system' ? 'system-line' : `bubble ${item.kind}`;
  if (animate) el.classList.add('animate-in');
  el.textContent = item.text;

  if (item.kind === 'user') {
    const pending = [...feedEl.querySelectorAll('.bubble.user.pending')].find((p) => p.textContent === item.text);
    if (pending) {
      el.classList.remove('animate-in'); // already animated in as the pending bubble
      pending.replaceWith(el);
      return true;
    }
  }
  appendToFeed(el);
  return true;
}

// forceScroll: used right after you send, so your own message is visible
// even if you had scrolled up.
// An empty conversation suggests what to ask. "data-send" asks straight
// away; "data-fill" starts the message for you to finish.
const CHAT_EMPTY_HTML = `
  <div class="empty-feed">
    <p>Ask Sairaa anything, or tell it what you've done.</p>
    <div class="chat-suggestions">
      <button type="button" class="chat-suggestion" data-send="What's on today?">What's on today?</button>
      <button type="button" class="chat-suggestion" data-send="What should I do next?">What should I do next?</button>
      <button type="button" class="chat-suggestion" data-fill="Add a task: ">Add a task…</button>
      <button type="button" class="chat-suggestion" data-fill="Note that ">Save a note…</button>
    </div>
  </div>`;
feedEl.addEventListener('click', (e) => {
  const chip = e.target.closest('.chat-suggestion');
  if (!chip) return;
  if (chip.dataset.send) {
    messageInput.value = chip.dataset.send;
    document.getElementById('messageForm').requestSubmit();
  } else {
    messageInput.value = chip.dataset.fill;
    autoGrow();
    messageInput.focus();
    messageInput.setSelectionRange(messageInput.value.length, messageInput.value.length);
  }
});

async function refreshFeed(options = {}) {
  const sessionId = currentSessionId;
  let sources;
  try {
    sources = await fetchFeedSources(sessionId);
  } catch (err) {
    return; // the next poll (or the next message) tries again
  }
  // Switched conversations while this was loading: it belongs to the old one.
  if (sessionId !== currentSessionId) return;
  const timeline = buildTimeline(sources.messages, sources.notifications);
  if (timeline.length === 0 && feedEl.children.length === 0) {
    feedEl.innerHTML = CHAT_EMPTY_HTML;
    return;
  }

  const firstRender = renderedIds.size === 0;
  const wasNearBottom = isNearBottom();
  let added = 0;
  timeline.forEach((item) => {
    if (renderItem(item, !firstRender)) added += 1;
  });
  if (!added && !options.forceScroll) return;

  if (firstRender) scrollToBottom(false);
  else if (options.forceScroll || wasNearBottom) scrollToBottom(true);
  else {
    unseenCount += added;
    updateJumpButton();
  }
}

const messageInput = document.getElementById('messageInput');
function autoGrow() {
  messageInput.style.height = 'auto';
  messageInput.style.height = `${messageInput.scrollHeight}px`;
}
messageInput.addEventListener('input', autoGrow);
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    document.getElementById('messageForm').requestSubmit();
  }
});

async function sendTextMessage(text) {
  touchActivity();
  addPendingUserBubble(text);
  showTypingIndicator();
  scrollToBottom(true);
  let data;
  try {
    data = await apiSend(`${API}/messages`, 'POST', { text, sessionId: currentSessionId });
  } catch (err) {
    const pending = [...feedEl.querySelectorAll('.bubble.user.pending')].find((p) => p.textContent === text);
    if (pending) pending.remove();
    messageInput.value = text; // give the text back so it isn't lost
    autoGrow();
    showToast(err.serverError || "Message didn't send — check your connection and try again.", 'danger');
    return null;
  } finally {
    hideTypingIndicator();
  }
  await refreshFeed({ forceScroll: true });
  // A chat message can create/change/delete a task or start/stop a timer:
  // keep Today, Tasks and the timer pill in sync. (Notes and Finance reload
  // whenever their page is opened.)
  refreshAllTaskViews();
  return data.reply;
}

document.getElementById('messageForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  messageInput.value = '';
  autoGrow();
  messageInput.disabled = true;
  try {
    await sendTextMessage(text);
  } finally {
    messageInput.disabled = false;
    messageInput.focus();
  }
});

// ---------- Microphone pipeline ----------
// One pipeline serves both voice mode (the mic button) and the "Hello
// Sairaa" wake word. An AudioWorklet streams raw samples to this thread,
// where a small voice-activity detector cuts them into utterances that are
// encoded as WAV for /voice/transcribe. Worklet messages keep arriving
// while the tab is in the background; the requestAnimationFrame polling
// this replaced stopped there, which a wake word can't afford.

const micBtn = document.getElementById('micBtn');
const voiceStatus = document.getElementById('voiceStatus');

const FRAME_SIZE = 2048; // samples per worklet message (~43 ms at 48 kHz)
const VAD_MIN_THRESHOLD = 0.02;
const SESSION_SEGMENT = { preRollMs: 300, silenceMs: 1500, maxMs: 30000, minVoicedMs: 300 };
const WAKE_SEGMENT = { preRollMs: 350, silenceMs: 700, maxMs: 6000, minVoicedMs: 300 };

const MIC_WORKLET_SOURCE = `
class MicCapture extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(${FRAME_SIZE}); this.n = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch) {
      for (let i = 0; i < ch.length; i++) {
        this.buf[this.n++] = ch[i];
        if (this.n === this.buf.length) {
          this.port.postMessage(this.buf);
          this.buf = new Float32Array(${FRAME_SIZE});
          this.n = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor('mic-capture', MicCapture);
`;

const mic = { stream: null, ctx: null, listener: null, noiseFloor: 0.005, opening: null, generation: 0 };

function ensureMic() {
  if (mic.ctx) return Promise.resolve();
  if (!mic.opening) mic.opening = openMic().finally(() => { mic.opening = null; });
  return mic.opening;
}

async function openMic() {
  const generation = mic.generation;
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  const ctx = new AudioContext();
  try {
    const url = URL.createObjectURL(new Blob([MIC_WORKLET_SOURCE], { type: 'application/javascript' }));
    await ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    const node = new AudioWorkletNode(ctx, 'mic-capture');
    node.port.onmessage = (e) => onMicFrame(e.data);
    ctx.createMediaStreamSource(stream).connect(node);
    node.connect(ctx.destination); // keeps the node running; it only outputs silence
  } catch (err) {
    stream.getTracks().forEach((t) => t.stop());
    ctx.close();
    throw err;
  }
  if (generation !== mic.generation) {
    // releaseMic() was called while this was still opening.
    stream.getTracks().forEach((t) => t.stop());
    ctx.close();
    return;
  }
  ctx.onstatechange = () => {
    updateWakeUi();
    if (voice.listening && ctx.state === 'running') setVoiceStatus('Listening…', 'listening');
  };
  mic.stream = stream;
  mic.ctx = ctx;
  // Browsers keep audio suspended until the page has had a click or key
  // press; unlockAudio() resumes it on the first one.
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function releaseMic() {
  mic.generation += 1;
  mic.listener = null;
  if (mic.stream) mic.stream.getTracks().forEach((t) => t.stop());
  if (mic.ctx) mic.ctx.close().catch(() => {});
  mic.stream = null;
  mic.ctx = null;
}

function unlockAudio() {
  if (mic.ctx && mic.ctx.state === 'suspended') mic.ctx.resume().catch(() => {});
}
document.addEventListener('pointerdown', unlockAudio, true);
document.addEventListener('keydown', unlockAudio, true);

function onMicFrame(frame) {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  const rms = Math.sqrt(sum / frame.length);
  // Background-noise estimate: drops quickly to quiet levels but rises only
  // slowly, so a fan or AC raises the bar for "speech" and speech doesn't.
  mic.noiseFloor = rms < mic.noiseFloor ? mic.noiseFloor * 0.9 + rms * 0.1 : mic.noiseFloor * 0.998 + rms * 0.002;
  if (mic.listener) mic.listener.push(frame, rms >= Math.max(VAD_MIN_THRESHOLD, mic.noiseFloor * 3));
}

// Cuts the frame stream into utterances: starts at the first loud frame
// (keeping a little audio from just before it, so the first syllable isn't
// clipped) and ends after `silenceMs` of quiet or at `maxMs`. Blips shorter
// than `minVoicedMs` (a cough, a door) are dropped without being sent.
function createSegmenter(opts, handlers) {
  const sampleRate = mic.ctx.sampleRate;
  const frameMs = (FRAME_SIZE / sampleRate) * 1000;
  const preRollFrames = Math.max(1, Math.ceil(opts.preRollMs / frameMs));
  let speaking = false;
  let frames = [];
  let voicedMs = 0;
  let silentMs = 0;

  function finish(reason) {
    const captured = frames;
    const voiced = voicedMs;
    speaking = false;
    frames = [];
    voicedMs = 0;
    silentMs = 0;
    if (voiced >= opts.minVoicedMs) handlers.onUtterance(concatFrames(captured), sampleRate, reason);
    else if (handlers.onDiscard) handlers.onDiscard();
  }

  return {
    push(frame, loud) {
      frames.push(frame);
      if (!speaking) {
        if (frames.length > preRollFrames) frames.shift();
        if (!loud) return;
        speaking = true;
        voicedMs = frameMs;
        silentMs = 0;
        if (handlers.onSpeechStart) handlers.onSpeechStart();
        return;
      }
      if (loud) {
        voicedMs += frameMs;
        silentMs = 0;
      } else {
        silentMs += frameMs;
      }
      if (silentMs >= opts.silenceMs) finish('silence');
      else if (frames.length * frameMs >= opts.maxMs) finish('cap');
    },
  };
}

function concatFrames(frames) {
  const out = new Float32Array(frames.length * FRAME_SIZE);
  frames.forEach((f, i) => out.set(f, i * FRAME_SIZE));
  return out;
}

// 16 kHz mono 16-bit WAV: what speech-to-text models work at, and a third
// of the size of the capture rate.
function encodeWav(samples, inRate) {
  const outRate = 16000;
  const ratio = inRate / outRate;
  const outLen = Math.floor(samples.length / ratio);
  const buffer = new ArrayBuffer(44 + outLen * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, s) => { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + outLen * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, outRate, true);
  view.setUint32(28, outRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, outLen * 2, true);
  for (let i = 0; i < outLen; i++) {
    // Average the input samples that fall into this output sample -- a
    // simple low-pass so downsampling doesn't alias.
    const start = Math.floor(i * ratio);
    const end = Math.min(samples.length, Math.max(start + 1, Math.floor((i + 1) * ratio)));
    let sum = 0;
    for (let j = start; j < end; j++) sum += samples[j];
    const v = Math.max(-1, Math.min(1, sum / (end - start)));
    view.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

async function transcribeSamples(samples, sampleRate) {
  const form = new FormData();
  form.append('audio', encodeWav(samples, sampleRate), 'speech.wav');
  const res = await apiFetch(`${API}/voice/transcribe`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`Transcription failed with ${res.status}`);
  const data = await res.json();
  return (data.text || '').trim();
}

function playChime() {
  return new Promise((resolve) => {
    const ctx = mic.ctx;
    if (!ctx || ctx.state !== 'running') { resolve(); return; }
    const t = ctx.currentTime;
    [[880, 0], [1320, 0.12]].forEach(([freq, offset]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.15, t + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.11);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + 0.12);
    });
    setTimeout(resolve, 350);
  });
}

// ---------- Voice conversation ----------
// A session is one back-and-forth voice conversation: listen -> transcribe
// -> send -> speak the reply -> listen again. Started by the mic button
// (runs until you turn it off) or by the wake word (ends by itself after a
// quiet pause, or when you say "stop"). The wake word never changes the page:
// away from Chat, a small bar (the voice HUD) shows what's happening.

const WAKE_SESSION_IDLE_MS = 8000;
const END_SESSION_PATTERN = /^(stop|cancel|never ?mind|that'?s all|that is all|good ?bye|bye,? sairaa?)[.!]?$/i;
// phase: 'starting' | 'listening' | 'thinking' | 'speaking'; caption: what
// was last heard or said, for the HUD.
const voice = { on: false, origin: null, id: 0, idleTimer: null, listening: false, phase: '', caption: '' };

function setVoiceStatus(text, phase) {
  voiceStatus.textContent = text;
  if (phase) voice.phase = phase;
  renderVoiceHud();
}

function setVoiceCaption(text) {
  voice.caption = text;
  renderVoiceHud();
}

// Chat has its own status line under the composer, so the HUD is for every
// other page.
function renderVoiceHud() {
  const hud = document.getElementById('voiceHud');
  const show = voice.on && currentPageName() !== 'chat';
  hud.classList.toggle('hidden', !show);
  document.body.classList.toggle('voice-hud-open', show);
  if (!show) return;
  hud.dataset.phase = voice.phase;
  document.getElementById('voiceHudStatus').textContent = voiceStatus.textContent;
  document.getElementById('voiceHudText').textContent = voice.caption;
}
document.getElementById('voiceHudEnd').addEventListener('click', () => endVoiceSession());

micBtn.addEventListener('click', () => (voice.on ? endVoiceSession() : startVoiceSession('manual')));

async function startVoiceSession(origin, firstRequest) {
  if (voice.on) return;
  stopWakeStandby();
  voice.on = true;
  voice.origin = origin;
  const id = ++voice.id;
  micBtn.classList.add('active');
  messageInput.disabled = true;
  document.querySelector('.send-btn').disabled = true;
  voice.caption = origin === 'wake' ? 'Hi — what can I do?' : '';
  setVoiceStatus('Starting microphone…', 'starting');
  updateWakeUi();
  try {
    await ensureMic();
  } catch (err) {
    console.error('Microphone access failed:', err);
    showToast('Could not access the microphone.', 'danger');
    endVoiceSession();
    return;
  }
  if (id !== voice.id) return;
  if (origin === 'wake') await playChime();
  if (id !== voice.id) return;
  if (firstRequest) await handleVoiceRequest(firstRequest, id);
  else listenForTurn(id);
}

function listenForTurn(id) {
  if (!voice.on || id !== voice.id || !mic.ctx) return;
  voice.listening = true;
  setVoiceStatus(mic.ctx.state === 'running' ? 'Listening…' : 'Click anywhere on the page to start talking', 'listening');
  const restartIdleTimer = () => {
    clearTimeout(voice.idleTimer);
    if (voice.origin === 'wake') {
      voice.idleTimer = setTimeout(() => { if (id === voice.id) endVoiceSession(); }, WAKE_SESSION_IDLE_MS);
    }
  };
  mic.listener = createSegmenter(SESSION_SEGMENT, {
    onSpeechStart: () => {
      clearTimeout(voice.idleTimer);
      micBtn.classList.add('recording');
    },
    onDiscard: () => {
      micBtn.classList.remove('recording');
      restartIdleTimer();
    },
    onUtterance: (samples, sampleRate) => {
      mic.listener = null;
      micBtn.classList.remove('recording');
      handleVoiceUtterance(samples, sampleRate, id);
    },
  });
  restartIdleTimer();
}

const HALLUCINATION_PATTERNS = [/^\.+$/, /^(you|thank you\.?|thanks for watching\.?|bye\.?|okay\.?|um+\.?|uh+\.?)$/i];
function looksLikeHallucination(text) {
  const trimmed = text.trim();
  if (trimmed.length < 3) return true;
  return HALLUCINATION_PATTERNS.some((pattern) => pattern.test(trimmed));
}

async function handleVoiceUtterance(samples, sampleRate, id) {
  voice.listening = false;
  setVoiceStatus('Thinking…', 'thinking');
  let text = '';
  try {
    text = await transcribeSamples(samples, sampleRate);
  } catch (err) {
    console.error('Transcription failed:', err);
    showToast("Couldn't catch that — please say it again.", 'danger');
  }
  if (id !== voice.id) return;
  if (!text || looksLikeHallucination(text)) {
    listenForTurn(id);
    return;
  }
  if (END_SESSION_PATTERN.test(text)) {
    endVoiceSession();
    return;
  }
  await handleVoiceRequest(text, id);
}

async function handleVoiceRequest(text, id) {
  voice.listening = false;
  voice.caption = `“${text}”`;
  setVoiceStatus('Thinking…', 'thinking');
  const reply = await sendTextMessage(text);
  if (id !== voice.id) return;
  if (reply) {
    setVoiceCaption(reply);
    await speakReply(reply);
  }
  if (id !== voice.id) return;
  await new Promise((r) => setTimeout(r, 300)); // let the speaker's echo die down
  listenForTurn(id);
}

function endVoiceSession() {
  if (!voice.on) return;
  voice.on = false;
  voice.id += 1;
  voice.listening = false;
  clearTimeout(voice.idleTimer);
  mic.listener = null;
  micBtn.classList.remove('active', 'recording');
  messageInput.disabled = false;
  document.querySelector('.send-btn').disabled = false;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  voice.phase = '';
  voice.caption = '';
  setVoiceStatus('');
  if (wake.enabled) startWakeStandby();
  else releaseMic();
  updateWakeUi();
}

function speakReply(text) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) { resolve(); return; }
    setVoiceStatus('Speaking…', 'speaking');
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    // Some browsers never fire onend (long replies, blocked audio) -- don't
    // let that freeze the conversation. Generous, so listening never starts
    // while the reply is still being spoken.
    const safety = setTimeout(() => {
      window.speechSynthesis.cancel();
      done();
    }, 5000 + text.length * 120);
    function done() {
      clearTimeout(safety);
      resolve();
    }
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.speak(utterance);
  });
}

// ---------- Wake word: "Hello Sairaa" ----------
// Two ways to listen, picked automatically:
//  - the browser's own speech recognition (Chrome, Edge): streaming and no
//    quota. Brave ships the API without a working service (it fails with a
//    "network" error) and Firefox doesn't have it, so...
//  - otherwise short utterances go through /voice/transcribe, like voice
//    mode. That spends the free transcription quota, so it's capped per
//    minute and pauses if the service keeps failing.

const WAKE_STORAGE_KEY = 'wakeWordEnabled';
const WAKE_CHECKS_PER_MINUTE = 8;
const WAKE_PAUSE_MS = 5 * 60 * 1000;
const WAKE_TARGET = 'saira';
// What recognizers often hear instead of "Sairaa". These are common words
// and names, so alone they only count right after a greeting ("hello
// sarah") or as the whole phrase -- never at the start of any sentence.
const WAKE_WEAK_NAMES = new Set(['sara', 'sarah', 'sarra', 'sera', 'sierra', 'sira', 'syra', 'cyra', 'zara', 'tyra', 'sighra']);
const WAKE_GREETINGS = new Set(['hello', 'hallo', 'hullo', 'helo', 'hi', 'hey', 'hay', 'ok', 'okay', 'namaste', 'namaskar']);

const wake = {
  enabled: false,
  engine: null, // 'browser' | 'server'
  state: 'off', // 'off' | 'standby' | 'error'
  error: '',
  recognition: null,
  browserUnavailable: false,
  restartDelay: 250,
  checkTimes: [],
  failures: 0,
  pausedUntil: 0,
};

function loadWakePreference() {
  try {
    return localStorage.getItem(WAKE_STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}
function saveWakePreference(on) {
  try {
    localStorage.setItem(WAKE_STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    /* private mode: the setting just won't persist */
  }
}

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

// 'strong': clearly the name (saira, sairaa, sayra, zaira, shaira...).
// 'weak': a common word/name it's often misheard as.
function wakeNameStrength(word) {
  if (WAKE_WEAK_NAMES.has(word)) return 'weak';
  if (editDistance(word, WAKE_TARGET) <= 1) return 'strong';
  return null;
}

// Returns null, or { remainder, autoSend } -- the remainder is whatever was
// said after the name ("Sairaa, spent 500 on lunch" -> "spent 500 on
// lunch"), sent straight away only when the name was heard clearly.
function matchWake(transcript) {
  const text = String(transcript).normalize('NFKD');
  const tokens = [...text.matchAll(/[\p{L}\p{N}']+/gu)].map((m) => ({
    word: m[0].toLowerCase().replace(/'/g, ''),
    end: m.index + m[0].length,
  }));
  const greeted = !!tokens[0] && WAKE_GREETINGS.has(tokens[0].word);
  const i = greeted ? 1 : 0;
  if (!tokens[i]) return null;
  let strength = wakeNameStrength(tokens[i].word);
  let nameEnd = tokens[i].end;
  if (!strength && tokens[i + 1] && tokens[i].word.length <= 4) {
    // The name heard as two words: "sai ra", "sigh ra".
    strength = wakeNameStrength(tokens[i].word + tokens[i + 1].word);
    nameEnd = tokens[i + 1].end;
  }
  if (!strength) return null;
  const remainder = text.slice(nameEnd).replace(/^[\s,.!?:;—–-]+/, '').trim().normalize('NFC');
  const nameOnly = !remainder || /^[.!?]*$/.test(remainder);
  if (strength === 'weak' && !greeted && !nameOnly) return null;
  return { remainder: nameOnly ? '' : remainder, autoSend: strength === 'strong' && !nameOnly && remainder.split(/\s+/).length >= 2 };
}

// Stays on whatever page is open: the conversation runs in the HUD.
function onWakeWord(match) {
  if (voice.on) return;
  startVoiceSession('wake', match.autoSend ? match.remainder : '');
}

async function startWakeStandby() {
  if (!wake.enabled || voice.on || wake.state === 'standby') return;
  wake.state = 'standby';
  wake.error = '';
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition && !wake.browserUnavailable) {
    releaseMic(); // the browser's recognizer captures audio itself
    startBrowserWake(SpeechRecognition);
  } else {
    await startServerWake();
  }
  updateWakeUi();
}

function stopWakeStandby() {
  wake.state = 'off';
  if (wake.recognition) {
    const rec = wake.recognition;
    wake.recognition = null;
    try {
      rec.abort();
    } catch {
      /* already stopped */
    }
  }
  if (mic.listener && mic.listener.isWake) mic.listener = null;
}

function startBrowserWake(SpeechRecognition) {
  wake.engine = 'browser';
  const rec = new SpeechRecognition();
  rec.lang = 'en-IN';
  rec.continuous = true;
  rec.interimResults = false;
  rec.maxAlternatives = 3;
  const startedAt = Date.now();
  wake.recognition = rec;

  rec.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (!e.results[i].isFinal) continue;
      for (let j = 0; j < e.results[i].length; j++) {
        const match = matchWake(e.results[i][j].transcript);
        if (match) {
          onWakeWord(match);
          return;
        }
      }
    }
  };
  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'audio-capture') {
      wake.state = 'error';
      wake.error = e.error === 'not-allowed'
        ? 'Microphone permission was denied — allow it in the browser’s site settings.'
        : 'No microphone was found.';
    } else if (['network', 'service-not-allowed', 'language-not-supported'].includes(e.error)) {
      wake.browserUnavailable = true;
    }
  };
  rec.onend = () => {
    if (wake.recognition !== rec) return; // stopped on purpose
    wake.recognition = null;
    if (wake.state !== 'standby') {
      updateWakeUi();
      return;
    }
    // Chrome ends "continuous" recognition every so often -- restart it, but
    // if it keeps dying straight away, stop relying on it.
    const endedQuickly = Date.now() - startedAt < 2000;
    wake.restartDelay = endedQuickly ? wake.restartDelay * 2 : 250;
    if (wake.browserUnavailable || wake.restartDelay > 4000) {
      wake.browserUnavailable = true;
      startServerWake().then(updateWakeUi);
      return;
    }
    setTimeout(() => {
      if (wake.state === 'standby' && !wake.recognition && !voice.on) startBrowserWake(SpeechRecognition);
    }, wake.restartDelay);
  };
  try {
    rec.start();
  } catch (err) {
    wake.recognition = null;
    wake.browserUnavailable = true;
    startServerWake().then(updateWakeUi);
  }
}

async function startServerWake() {
  wake.engine = 'server';
  try {
    await ensureMic();
  } catch (err) {
    console.error('[wake] microphone unavailable:', err);
    wake.state = 'error';
    wake.error = err && err.name === 'NotAllowedError'
      ? 'Microphone permission was denied — allow it in the browser’s site settings.'
      : 'Could not access the microphone.';
    updateWakeUi();
    return;
  }
  if (wake.state !== 'standby' || voice.on || !mic.ctx) return;
  const listener = createSegmenter(WAKE_SEGMENT, { onUtterance: checkForWakeWord });
  listener.isWake = true;
  mic.listener = listener;
}

async function checkForWakeWord(samples, sampleRate, reason) {
  const now = Date.now();
  if (now < wake.pausedUntil) return;
  wake.checkTimes = wake.checkTimes.filter((t) => now - t < 60000);
  if (wake.checkTimes.length >= WAKE_CHECKS_PER_MINUTE) return; // noisy room: protect the quota
  wake.checkTimes.push(now);
  try {
    const text = await transcribeSamples(samples, sampleRate);
    wake.failures = 0;
    const match = matchWake(text);
    if (match && wake.state === 'standby' && !voice.on) {
      // Cut off at the length limit: the request after the name may be
      // incomplete, so just open the conversation instead of sending it.
      onWakeWord(reason === 'cap' ? { ...match, autoSend: false } : match);
    }
  } catch (err) {
    wake.failures += 1;
    if (wake.failures >= 3) {
      wake.failures = 0;
      wake.pausedUntil = Date.now() + WAKE_PAUSE_MS;
      updateWakeUi();
      setTimeout(updateWakeUi, WAKE_PAUSE_MS + 500);
    }
  }
}

function updateWakeUi() {
  const pill = document.getElementById('wakePill');
  document.getElementById('wakeToggle').classList.toggle('on', wake.enabled);

  let state = 'off';
  let label = '';
  let detail = '';
  if (!wake.enabled) {
    state = 'off';
  } else if (voice.on) {
    state = 'session';
    label = voice.origin === 'wake' ? 'Talking' : 'Voice mode';
    detail = voice.origin === 'wake'
      ? 'In a voice conversation — it ends after a few quiet seconds, or say “stop”.'
      : 'Voice mode is on — “Hello Sairaa” listening resumes when you turn it off.';
  } else if (wake.state === 'error') {
    state = 'error';
    label = 'Mic blocked';
    detail = wake.error;
  } else if (Date.now() < wake.pausedUntil) {
    state = 'paused';
    label = 'Voice paused';
    detail = 'The speech service kept failing (probably its free rate limit), so listening is paused for a few minutes.';
  } else if (wake.engine === 'server' && mic.ctx && mic.ctx.state !== 'running') {
    state = 'needs-activation';
    label = 'Click to enable';
    detail = 'Click anywhere on the page once — browsers only allow audio after you interact with the page.';
  } else if (wake.state === 'standby') {
    state = 'standby';
    label = 'Hello Sairaa';
    detail = wake.engine === 'browser'
      ? 'Listening for “Hello Sairaa” with your browser’s speech recognition.'
      : 'Listening for “Hello Sairaa” with server transcription (this browser’s own speech recognition isn’t available, e.g. in Brave). To protect the free quota it checks at most 8 phrases a minute.';
  }

  pill.className = `wake-pill wake-${state}${state === 'off' ? ' hidden' : ''}`;
  pill.querySelector('.wake-pill-label').textContent = label;
  pill.title = detail;
  pill.setAttribute('aria-label', `Wake word: ${label || 'off'}. ${detail}`);
  document.getElementById('wakeStatusText').textContent = wake.enabled ? detail : '';
  if (!voice.on) {
    setVoiceStatus(
      state === 'standby' ? 'Say “Hello Sairaa” to talk hands-free'
        : state === 'needs-activation' ? 'Click anywhere once to enable “Hello Sairaa”'
        : ''
    );
  }
}

document.getElementById('wakeToggle').addEventListener('click', async () => {
  wake.enabled = !wake.enabled;
  saveWakePreference(wake.enabled);
  if (wake.enabled) {
    await startWakeStandby();
    if (wake.state !== 'error') showToast('Say “Hello Sairaa” or “Sairaa” to start talking.');
  } else {
    stopWakeStandby();
    if (!voice.on) releaseMic();
    showToast('Wake word turned off.');
  }
  updateWakeUi();
});

document.getElementById('wakePill').addEventListener('click', () => {
  showPage('settings');
  document.getElementById('voiceSettings').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ================================================================
// SIGN IN / SIGN OUT
// ================================================================
// One account, created on the server with scripts/create-user.js. The
// session lives in an HttpOnly cookie this page can't read, so the server is
// the only judge of "signed in": /auth/me at start-up, and any 401 later.

let currentUser = null;

function showLoginScreen() {
  const screen = document.getElementById('loginScreen');
  if (!screen.classList.contains('hidden')) return;
  document.querySelector('.app-shell').inert = true;
  screen.classList.remove('hidden');
  document.getElementById('loginEmail').focus();
}

function setLoginError(message) {
  const el = document.getElementById('loginError');
  el.textContent = message || '';
  el.classList.toggle('hidden', !message);
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) {
    setLoginError('Enter your email and password.');
    return;
  }
  const button = document.getElementById('loginSubmit');
  button.disabled = true;
  setLoginError('');
  try {
    // Plain fetch, not apiFetch: a 401 here means "wrong password".
    const res = await window.fetch(`${API}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: JSON_HEADERS,
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) {
      location.reload(); // start the app fresh, signed in
      return;
    }
    const data = await res.json().catch(() => null);
    setLoginError((data && data.error) || 'Could not sign in — try again.');
  } catch (err) {
    setLoginError("Can't reach the server — check your connection and try again.");
  }
  button.disabled = false;
  document.getElementById('loginPassword').select();
});

document.getElementById('signOutBtn').addEventListener('click', async () => {
  try {
    await window.fetch(`${API}/auth/logout`, { method: 'POST', credentials: 'include' });
  } catch (err) {
    // The reload below asks the server again either way.
  }
  location.reload();
});

// 'in' = signed in, or the server can't be reached (then each view shows its
// own "couldn't load" state); 'out' = show the sign-in screen; 'wrong' = the
// server at /api has no sign-in route at all, so it isn't this app's backend
// (an old deploy, or a service built from another repo); 'busy' = the host
// answered for the server -- Render's free instance asleep or waking (429
// "hibernate-rate-limited"), or the proxy timing out on it (502/503/504).
// Render doesn't wake a sleeping instance for requests forwarded by Vercel,
// so the browser asks it directly via /wake (a redirect to the backend's
// /health, set in vercel.json; server.js locally).
const SERVER_BUSY = [429, 502, 503, 504];

async function checkSignedIn() {
  try {
    const res = await window.fetch(`${API}/auth/me`, { credentials: 'include' });
    if (res.status === 401) return 'out';
    if (res.status === 404) return 'wrong';
    if (SERVER_BUSY.includes(res.status)) return 'busy';
    if (res.ok) currentUser = (await res.json()).user;
    return 'in';
  } catch (err) {
    return 'in';
  }
}

// Asks again until the server itself answers, showing the waking screen
// meanwhile -- instead of starting the app into a "couldn't load" on every page.
async function waitForServer() {
  const started = Date.now();
  let delay = 3000;
  let state = await checkSignedIn();
  while (state === 'busy') {
    wakeServer();
    showWakingScreen(Math.round((Date.now() - started) / 1000));
    await new Promise((resolve) => setTimeout(resolve, delay));
    delay = Math.min(delay * 1.5, 15000);
    state = await checkSignedIn();
  }
  hideWakingScreen();
  return state;
}

// One wake request at a time: Render holds it open while the instance boots,
// and it's sent again only once that one has finished.
let wakeRequest = null;
function wakeServer() {
  if (wakeRequest) return;
  // no-cors: only the request matters; the (cross-site) answer isn't read.
  wakeRequest = window
    .fetch('/wake', { mode: 'no-cors', cache: 'no-store' })
    .catch(() => {})
    .finally(() => {
      wakeRequest = null;
    });
}

function showWakingScreen(seconds) {
  document.querySelector('.app-shell').inert = true;
  document.getElementById('wakingScreen').classList.remove('hidden');
  document.getElementById('wakingStatus').textContent =
    seconds < 5 ? 'Waiting for the server' : `Still waiting for the server (${seconds} s)`;
}

function hideWakingScreen() {
  const screen = document.getElementById('wakingScreen');
  if (screen.classList.contains('hidden')) return;
  screen.classList.add('hidden');
  document.querySelector('.app-shell').inert = false;
}

// Says so on the sign-in screen instead of letting every page fail with 404s.
function showWrongBackend() {
  showLoginScreen();
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  setLoginError(
    `This page is connected to a server that isn't the Sairaa backend (it has no sign-in: /api/auth/me answered 404). ` +
      (local
        ? 'Check API_URL in frontend/.env — the frontend terminal says which server it is.'
        : 'Check which backend vercel.json forwards /api to, and that it runs the current backend code.')
  );
  document.getElementById('loginSubmit').disabled = true;
}

// ================================================================
// INITIAL LOAD
// ================================================================

// Deferred to DOMContentLoaded so gts.js (loaded after this file) has run
// and its page loaders exist before a #leads/#content URL is opened.
// Nothing loads (and nothing polls) until the server says we're signed in.
document.addEventListener('DOMContentLoaded', async () => {
  renderIcons(document);
  const state = await waitForServer();
  if (state === 'wrong') {
    showWrongBackend();
    return;
  }
  if (state === 'out') {
    showLoginScreen();
    return;
  }
  startApp();
});

function startApp() {
  document.getElementById('accountEmail').textContent = currentUser ? currentUser.email : '';
  renderTodayHeader();
  // Open the page named in the URL (#tasks, #finance...), e.g. after a
  // refresh -- Today when there's none. Opening a page loads it.
  const hashPage = location.hash.slice(1);
  const initialPage = PAGES.includes(hashPage) ? hashPage : 'today';
  showPage(initialPage, { push: false });
  // Today also feeds the running-timer pill in the top bar, whatever page is open.
  if (initialPage !== 'today') loadTodayPage();

  // Keep Today current: a new day starting, a postponed task coming back, or
  // a timer started from another device or from Chat.
  setInterval(() => {
    if (!document.hidden) loadTodayPage();
  }, 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) loadTodayPage();
  });

  wake.enabled = loadWakePreference();
  updateWakeUi();
  if (wake.enabled) startWakeStandby();

  // New replies and reminders, while the conversation is on screen. Opening
  // Chat catches up on anything that arrived meanwhile.
  setInterval(() => {
    if (!document.hidden && currentPageName() === 'chat') refreshFeed();
  }, 5000);
}
