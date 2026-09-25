// Backend URL: the local backend when the page itself is opened locally,
// the deployed Render backend everywhere else (e.g. on Vercel). This way
// local development always tests local backend code, and the deployed
// site never needs this line edited before a deploy.
const PRODUCTION_API = 'https://personal-ai-assistance-vsyf.onrender.com/api';
const API = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  ? 'http://localhost:3000/api'
  : PRODUCTION_API;
const JSON_HEADERS = { 'Content-Type': 'application/json' };

// ---------- Icons (inline SVG, Feather-style, no external dependency) ----------

const ICONS = {
  home: '<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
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
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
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

// Goals created through chat often embed the description in the title
// ("Build X Description: long paragraph..."). Split it for display only --
// the stored goal is left untouched.
function splitGoalTitle(g) {
  const m = /^([\s\S]*?)\s+Description:\s*([\s\S]*)$/i.exec((g && g.title) || '');
  if (!m) return { title: g ? g.title : '', description: (g && g.definitionOfDone) || '' };
  return { title: m[1].trim(), description: (g.definitionOfDone || m[2]).trim() };
}

function fmtDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h}h ${m}m`;
}

function fmtBlockTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

// fetch() only rejects on network failure, not on 4xx/5xx -- without this,
// a failed save would still show a "saved" toast.
async function apiSend(url, method, body) {
  const res = await fetch(url, { method, headers: JSON_HEADERS, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) throw new Error(`${method} ${url} failed with ${res.status}`);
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

const PAGES = ['gts', 'today', 'chat', 'news', 'tasks', 'goals', 'notes', 'finance', 'calendar', 'settings'];
const PAGE_TITLES = {
  gts: 'GTS Dashboard',
  today: 'Today',
  chat: 'Chat',
  news: 'Intelligence',
  tasks: 'Tasks',
  goals: 'Goals',
  notes: 'Notes',
  finance: 'Finance',
  calendar: 'Calendar',
  settings: 'Settings',
};

// Each page has a URL (#tasks, #finance, ...) so refresh keeps you on the
// same page and the browser's Back button works.
//   push:  add a history entry (false when reacting to Back/Forward or load)
//   focus: move focus to the page title so screen readers announce the new
//          page (only for user-initiated navigation)
function showPage(name, { push = true, focus = false } = {}) {
  // The dashboard belongs to GTS, so reaching it any way (nav, URL, Back)
  // switches the workspace there first.
  if (name === 'gts' && currentWorkspace !== 'gts') setWorkspace('gts');
  const changed = document.getElementById('page-' + name).classList.contains('hidden');
  PAGES.forEach((p) => document.getElementById('page-' + p).classList.toggle('hidden', p !== name));
  document.querySelectorAll('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.page === name));
  document.getElementById('pageTitle').textContent = PAGE_TITLES[name];
  document.getElementById('workspacePill').classList.toggle('hidden', !WORKSPACE_PAGES.has(name));
  document.title = `${PAGE_TITLES[name]} · Varsha AI`;
  if (push && location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
  if (changed) document.getElementById('main').scrollTop = 0;
  if (focus) document.getElementById('pageTitle').focus({ preventScroll: true });
  closeDrawer();

  // The feed can't be scrolled while its page is hidden, so land on the
  // latest message whenever Chat is opened.
  if (name === 'chat') requestAnimationFrame(() => scrollToBottom(false));
  if (name === 'gts') loadGtsDashboard();
  if (name === 'today') loadTodayPage();
  if (name === 'tasks') loadTasksPage();
  if (name === 'goals') loadGoalsPage();
  if (name === 'news') loadNewsPage();
  if (name === 'notes') loadNotesPage();
  if (name === 'finance') loadFinancePage();
  if (name === 'calendar') loadCalendarPage();
  if (name === 'settings') loadSettingsPage();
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

// ---------- Mobile sidebar drawer ----------

const sidebar = document.getElementById('sidebar');
const sidebarBackdrop = document.getElementById('sidebarBackdrop');
const menuToggleBtn = document.getElementById('menuToggleBtn');
function openDrawer() {
  sidebar.classList.add('open');
  sidebarBackdrop.classList.add('open');
  menuToggleBtn.setAttribute('aria-expanded', 'true');
  menuToggleBtn.setAttribute('aria-label', 'Close menu');
  const active = sidebar.querySelector('.nav-item.active') || sidebar.querySelector('.nav-item');
  if (active) active.focus({ preventScroll: true });
}
function closeDrawer() {
  const wasOpen = sidebar.classList.contains('open');
  sidebar.classList.remove('open');
  sidebarBackdrop.classList.remove('open');
  menuToggleBtn.setAttribute('aria-expanded', 'false');
  menuToggleBtn.setAttribute('aria-label', 'Open menu');
  if (wasOpen && sidebar.contains(document.activeElement)) menuToggleBtn.focus({ preventScroll: true });
}
document.getElementById('menuToggleBtn').addEventListener('click', () => {
  sidebar.classList.contains('open') ? closeDrawer() : openDrawer();
});
sidebarBackdrop.addEventListener('click', closeDrawer);

// ---------- Notifications bell ----------

document.getElementById('notificationsBtn').addEventListener('click', async () => {
  const res = await fetch(`${API}/notifications?unreadOnly=true`);
  const items = await res.json();
  if (!items.length) {
    showToast('No new notifications.');
    return;
  }
  showToast(`${items.length} unread: ${items[0].title}`);
  await fetch(`${API}/notifications/read-all`, { method: 'PATCH' });
});

// ---------- Workspace ----------
// Personal vs GTS. Filters the Tasks and Goals pages and what Chat sees and
// creates; Today and Calendar always show every workspace, since both share
// one day's capacity and one schedule. Remembered per browser.

const WORKSPACE_LABELS = { personal: 'Personal', gts: 'GTS' };
const WORKSPACE_PAGES = new Set(['chat', 'tasks', 'goals']);

function loadWorkspacePreference() {
  const stored = localStorage.getItem('workspace');
  return WORKSPACE_LABELS[stored] ? stored : 'personal';
}
let currentWorkspace = loadWorkspacePreference();

// Records from before workspaces existed may come back without the field.
function workspaceOf(item) {
  return (item && item.workspace) || 'personal';
}

function workspaceTagHtml(item) {
  return workspaceOf(item) === 'gts' ? '<span class="tag tag-workspace-gts">GTS</span>' : '';
}

function applyWorkspaceUi() {
  document.querySelectorAll('#workspaceTabs .filter-tab').forEach((b) =>
    b.classList.toggle('active', b.dataset.workspace === currentWorkspace)
  );
  const pill = document.getElementById('workspacePill');
  pill.textContent = WORKSPACE_LABELS[currentWorkspace];
  pill.classList.toggle('is-gts', currentWorkspace === 'gts');
  document.getElementById('gtsNavItem').classList.toggle('hidden', currentWorkspace !== 'gts');
  document.getElementById('messageInput').placeholder = `Ask Varsha anything… (${WORKSPACE_LABELS[currentWorkspace]})`;
}

function setWorkspace(ws) {
  if (ws === currentWorkspace) return;
  currentWorkspace = ws;
  localStorage.setItem('workspace', ws);
  // Drop the old workspace's caches now, so the task modal can't offer its
  // goals in the moment before the reload below lands.
  cachedGoals = [];
  cachedTasksAll = [];
  applyWorkspaceUi();
  if (ws !== 'gts' && currentPageName() === 'gts') showPage('today'); // its nav item just disappeared
  refreshAllTaskViews();
  showToast(`Switched to ${WORKSPACE_LABELS[ws]}.`);
}
document.querySelectorAll('#workspaceTabs .filter-tab').forEach((btn) =>
  btn.addEventListener('click', () => setWorkspace(btn.dataset.workspace))
);

// ---------- Shared state ----------

let cachedGoals = []; // active goals in the current workspace
let cachedTasksAll = []; // every task in the current workspace
let cachedCapacityHours = null;

function populateTaskGoalSelect(select, goals, currentValue) {
  select.innerHTML = '<option value="">No goal</option>';
  goals.forEach((g) => {
    const opt = document.createElement('option');
    opt.value = g._id;
    opt.textContent = splitGoalTitle(g).title;
    select.appendChild(opt);
  });
  select.value = currentValue || '';
}

// Any task mutation can change today's schedule, goal progress, and the
// tasks list at once -- reload everything that could be affected rather
// than tracking exactly which page needs which refresh.
async function refreshAllTaskViews() {
  await Promise.all([
    loadTodayPage(),
    loadTasksPage(),
    loadGoalsPage(),
    currentWorkspace === 'gts' ? loadGtsDashboard() : null,
  ]);
}

// Opens the edit modal from just an id. The cache only holds the current
// workspace, so anything else is fetched in full -- opening the modal with a
// partial task would save blanks over its real impact/effort/deadline.
async function openTaskModalById(id) {
  let task = cachedTasksAll.find((t) => t._id === id);
  if (!task) {
    try {
      task = await apiGet(`${API}/tasks/${id}`);
    } catch (err) {
      showToast("Couldn't load that task — try again.", 'danger');
      return;
    }
  }
  openTaskModal(task);
}

// ================================================================
// TODAY
// ================================================================

function renderTodayHeader() {
  const now = new Date();
  const hour = now.getHours();
  document.getElementById('todayGreeting').textContent =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  document.getElementById('todayDate').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

async function loadTodayPage() {
  const [scheduleRes, pendingRes, goalsRes] = await Promise.all([
    fetch(`${API}/schedule/today`),
    fetch(`${API}/tasks/pending`),
    fetch(`${API}/goals?status=active`),
  ]);
  // Today spans every workspace; only the task-modal goal cache is narrowed.
  const schedule = await scheduleRes.json();
  const pendingTasks = await pendingRes.json();
  const goals = await goalsRes.json();
  cachedGoals = goals.filter((g) => workspaceOf(g) === currentWorkspace);

  renderTodayStats(schedule, pendingTasks, goals);
  renderScheduleTimeline(schedule);
  renderUnscheduled(schedule);
}

function renderTodayStats(schedule, pendingTasks, goals) {
  const blocks = schedule.blocks || [];

  document.getElementById('statPlannedCount').textContent = blocks.length;
  document.getElementById('statPlannedLabel').textContent = `Planned · ${pendingTasks.length} pending total`;

  const plannedMinutes = blocks.reduce((sum, b) => sum + (new Date(b.end) - new Date(b.start)) / 60000, 0);
  document.getElementById('statScheduledTime').textContent = fmtDuration(plannedMinutes);
  document.getElementById('statScheduledLabel').textContent =
    cachedCapacityHours != null ? `Scheduled · ${cachedCapacityHours}h available` : 'Scheduled time';

  const energyCounts = {};
  blocks.forEach((b) => {
    const e = b.energyRequired || 'medium';
    energyCounts[e] = (energyCounts[e] || 0) + 1;
  });
  const topEnergy = Object.keys(energyCounts).sort((a, b) => energyCounts[b] - energyCounts[a])[0];
  document.getElementById('statEnergy').textContent = blocks.length ? capitalize(topEnergy) : '—';

  const weightRank = { High: 3, Medium: 2, Low: 1 };
  const topWeight = goals.reduce((top, g) => (!top || weightRank[g.weight] > weightRank[top] ? g.weight : top), null);
  document.getElementById('statPriority').textContent = topWeight || '—';
  const priorityLabel = document.getElementById('statPriorityLabel');
  priorityLabel.textContent = topWeight
    ? goals
        .filter((g) => g.weight === topWeight)
        .map((g) => splitGoalTitle(g).title)
        .join(', ')
    : 'No active goals';
  priorityLabel.title = priorityLabel.textContent; // full text when the card truncates it
}

function tagForImpact(impact) {
  if (!impact) return null;
  if (impact >= 4) return { cls: 'tag-impact-high', label: 'High impact' };
  if (impact === 3) return { cls: 'tag-impact-medium', label: 'Medium impact' };
  return { cls: 'tag-impact-low', label: 'Low impact' };
}
function tagForEnergy(energy) {
  const e = energy || 'medium';
  return { cls: `tag-energy-${e}`, label: `${capitalize(e)} energy` };
}

function scheduleEmptyStateHtml(schedule) {
  if (!schedule.generatedAt) {
    return emptyStateHtml({
      icon: 'calendar',
      title: "Your day isn't planned yet",
      message: 'Hit "Plan my day" to generate a schedule from your pending tasks.',
      actionLabel: 'Plan my day',
      actionId: 'scheduleEmptyPlanBtn',
    });
  }
  return emptyStateHtml({
    icon: 'calendar',
    title: 'Nothing fit today',
    message: "Every pending task is too big for today's hours — see below.",
  });
}

function closeAllMenus() {
  document.querySelectorAll('.more-menu.open').forEach((m) => m.classList.remove('open'));
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.timeline-actions')) closeAllMenus();
});

function renderScheduleTimeline(schedule) {
  const container = document.getElementById('scheduleTimeline');
  const blocks = schedule.blocks || [];
  const badge = document.getElementById('scheduleAvailableBadge');

  const totalCapacityMin = (schedule.availableWindows || []).reduce(
    (sum, w) => sum + (new Date(w.end) - new Date(w.start)) / 60000,
    0
  );
  badge.textContent = totalCapacityMin ? `${fmtDuration(totalCapacityMin)} available` : 'not planned';

  container.innerHTML = '';
  if (!blocks.length) {
    container.innerHTML = scheduleEmptyStateHtml(schedule);
    renderIcons(container);
    const btn = document.getElementById('scheduleEmptyPlanBtn');
    if (btn) btn.addEventListener('click', runPlanDay);
    return;
  }

  blocks.forEach((b, i) => {
    const durationMin = Math.round((new Date(b.end) - new Date(b.start)) / 60000);
    const impactTag = tagForImpact(b.impact);
    const energyTag = tagForEnergy(b.energyRequired);
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
      <div class="timeline-rail">
        <div class="timeline-dot${b.reason === 'fixed commitment' ? ' fixed' : ''}"></div>
        <div class="timeline-line"></div>
      </div>
      <div class="timeline-content">
        <div>
          <div class="timeline-time">${fmtBlockTime(b.start)} – ${fmtBlockTime(b.end)} · ${durationMin} min</div>
          <div class="timeline-title">${escapeHtml(b.title || '(untitled)')}</div>
          <div class="timeline-tags">
            ${workspaceTagHtml(b)}
            ${impactTag ? `<span class="tag ${impactTag.cls}">${impactTag.label}</span>` : ''}
            <span class="tag ${energyTag.cls}">${energyTag.label}</span>
          </div>
          ${b.reason ? `<div class="timeline-reason">Reason: ${escapeHtml(b.reason)}</div>` : ''}
        </div>
        <div class="timeline-actions">
          <button class="more-btn" data-icon="more" data-idx="${i}" aria-haspopup="true" aria-expanded="false" aria-label="More actions for ${escapeHtml(b.title || 'this task')}"></button>
          <div class="more-menu" id="blockMenu-${i}">
            <button data-action="edit" data-id="${b.taskId}">Edit</button>
            <button data-action="complete" data-id="${b.taskId}">Mark complete</button>
            <button class="danger" data-action="delete" data-id="${b.taskId}" data-title="${escapeHtml(b.title || '')}">Delete</button>
          </div>
        </div>
      </div>
    `;
    container.appendChild(item);
  });

  renderIcons(container);

  container.querySelectorAll('.more-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = document.getElementById(`blockMenu-${btn.dataset.idx}`);
      const wasOpen = menu.classList.contains('open');
      closeAllMenus();
      if (!wasOpen) menu.classList.add('open');
    });
  });

  container.querySelectorAll('[data-action="edit"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeAllMenus();
      openTaskModalById(btn.dataset.id);
    });
  });
  container.querySelectorAll('[data-action="complete"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      closeAllMenus();
      await fetch(`${API}/tasks/${btn.dataset.id}/status`, { method: 'PATCH', headers: JSON_HEADERS, body: JSON.stringify({ status: 'done' }) });
      showToast('Task marked complete.');
      refreshAllTaskViews();
    });
  });
  container.querySelectorAll('[data-action="delete"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      closeAllMenus();
      const ok = await confirmDialog('Delete task?', `"${btn.dataset.title}" will be permanently deleted. This cannot be undone.`);
      if (!ok) return;
      await fetch(`${API}/tasks/${btn.dataset.id}`, { method: 'DELETE' });
      showToast('Task deleted.');
      refreshAllTaskViews();
    });
  });
}

function renderUnscheduled(schedule) {
  const container = document.getElementById('unscheduledContainer');
  const badge = document.getElementById('unscheduledCountBadge');
  const items = schedule.unscheduled || [];
  badge.textContent = `${items.length} task${items.length === 1 ? '' : 's'}`;

  container.innerHTML = '';
  if (!items.length) {
    container.innerHTML = `<p class="all-fit-message"><span class="icon-inline" data-icon="checkCircle" style="color:var(--success-text)"></span>Everything fits in today's plan.</p>`;
    renderIcons(container);
    return;
  }
  const ul = document.createElement('ul');
  ul.className = 'unscheduled-list';
  items.forEach((u) => {
    const li = document.createElement('li');
    li.className = 'unscheduled-item';
    li.innerHTML = `<span class="u-title">${escapeHtml(u.title || '(untitled)')} ${workspaceTagHtml(u)}</span><span class="u-reason">${escapeHtml(u.reason || '')}</span>`;
    ul.appendChild(li);
  });
  container.appendChild(ul);
}

// Shared by every "Plan my day" button (Today, GTS Dashboard, empty states);
// the clicked one shows the busy state.
async function runPlanDay(e) {
  const btn = e && e.currentTarget instanceof HTMLButtonElement ? e.currentTarget : document.getElementById('planDayBtn');
  const label = btn.querySelector('.btn-label');
  const prevText = label.textContent;
  btn.disabled = true;
  label.textContent = 'Planning…';
  try {
    await fetch(`${API}/schedule/today/recalculate`, { method: 'POST' });
    await Promise.all([loadTodayPage(), currentWorkspace === 'gts' ? loadGtsDashboard() : null]);
    showToast('Today has been planned.');
  } catch (err) {
    showToast('Could not plan your day — try again.', 'danger');
  } finally {
    btn.disabled = false;
    label.textContent = prevText;
  }
}
document.getElementById('planDayBtn').addEventListener('click', runPlanDay);
document.getElementById('heroNewTaskBtn').addEventListener('click', () => openTaskModal());

// ================================================================
// TASK MODAL (create + edit, shared by every page)
// ================================================================

let editingTaskId = null;
let editingTask = null; // as it was when the modal opened, for change detection
let selectedWeekdays = new Set();
let recurToggleOn = false;

// The goal list always matches the workspace picked in the modal, which can
// differ from the current one (editing a Today block from the other
// workspace, or moving a task across).
async function fillTaskGoalSelect(ws, currentValue) {
  const select = document.getElementById('tmGoal');
  let goals = cachedGoals;
  if (ws !== currentWorkspace) {
    populateTaskGoalSelect(select, [], '');
    try {
      goals = await apiGet(`${API}/goals?status=active&workspace=${ws}`);
    } catch (err) {
      goals = [];
    }
    if (document.getElementById('tmWorkspace').value !== ws) return; // switched again meanwhile
  }
  populateTaskGoalSelect(select, goals, currentValue);
}
document.getElementById('tmWorkspace').addEventListener('change', (e) => fillTaskGoalSelect(e.target.value, ''));

function setRecurToggle(on) {
  recurToggleOn = on;
  document.getElementById('tmRecurToggle').classList.toggle('on', on);
  document.getElementById('tmRecurOptions').classList.toggle('hidden', !on);
}
document.getElementById('tmRecurToggle').addEventListener('click', () => setRecurToggle(!recurToggleOn));

function updateWeekdayVisibility() {
  const weekly = document.getElementById('tmRecurFrequency').value === 'weekly';
  document.getElementById('tmWeekdayPicker').classList.toggle('hidden', !weekly);
}
document.getElementById('tmRecurFrequency').addEventListener('change', updateWeekdayVisibility);

function renderWeekdayChips() {
  document.querySelectorAll('#tmWeekdayPicker .weekday-chip').forEach((chip) => {
    chip.classList.toggle('active', selectedWeekdays.has(chip.dataset.day));
  });
}
document.querySelectorAll('#tmWeekdayPicker .weekday-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    if (selectedWeekdays.has(chip.dataset.day)) selectedWeekdays.delete(chip.dataset.day);
    else selectedWeekdays.add(chip.dataset.day);
    renderWeekdayChips();
  });
});

function openTaskModal(task) {
  editingTaskId = task ? task._id : null;
  editingTask = task || null;
  document.getElementById('taskModalTitle').textContent = task ? 'Edit task' : 'New task';
  document.getElementById('tmSaveBtn').textContent = task ? 'Save changes' : 'Create task';
  document.getElementById('tmDeleteBtn').style.display = task ? 'inline-flex' : 'none';

  const ws = task ? workspaceOf(task) : currentWorkspace;
  document.getElementById('tmWorkspace').value = ws;
  fillTaskGoalSelect(ws, task ? task.goalId : '');
  document.getElementById('tmTitle').value = task ? task.title || '' : '';
  document.getElementById('tmImpact').value = task && task.impact ? String(task.impact) : '';
  document.getElementById('tmEffort').value = task && task.effortMinutes ? task.effortMinutes : '';
  document.getElementById('tmDeadline').value = task && task.deadline ? task.deadline.slice(0, 10) : '';
  document.getElementById('tmEnergy').value = task && task.energyRequired ? task.energyRequired : '';
  document.getElementById('tmStatus').value = task ? task.status || 'pending' : 'pending';

  // Recurrence only makes sense when creating a brand-new task, or editing
  // the recurring rule itself (a template) -- not a specific day's instance.
  const canRecur = !task || task.status === 'template';
  document.getElementById('tmRecurToggle').closest('.field').classList.toggle('hidden', !canRecur);
  if (canRecur) {
    const recurring = !!(task && task.recurrence && task.recurrence.enabled);
    setRecurToggle(recurring);
    document.getElementById('tmRecurFrequency').value = recurring ? task.recurrence.frequency : 'daily';
    selectedWeekdays = new Set(recurring && task.recurrence.frequency === 'weekly' ? task.recurrence.days : []);
    renderWeekdayChips();
    updateWeekdayVisibility();
  } else {
    setRecurToggle(false);
    document.getElementById('tmRecurOptions').classList.add('hidden');
  }

  document.getElementById('taskModalBackdrop').classList.remove('hidden');
}
function closeTaskModal() {
  document.getElementById('taskModalBackdrop').classList.add('hidden');
  editingTaskId = null;
  editingTask = null;
}
document.getElementById('taskModalClose').addEventListener('click', closeTaskModal);
document.getElementById('tmCancelBtn').addEventListener('click', closeTaskModal);

document.getElementById('tmSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const title = document.getElementById('tmTitle').value.trim();
  if (!title) {
    setFieldError(document.getElementById('tmTitle'), 'Give the task a title.');
    return;
  }

  const goalId = document.getElementById('tmGoal').value || null;
  const impactVal = document.getElementById('tmImpact').value;
  const effortVal = document.getElementById('tmEffort').value;
  const deadlineVal = document.getElementById('tmDeadline').value;
  const energyVal = document.getElementById('tmEnergy').value;
  const statusVal = document.getElementById('tmStatus').value;

  const workspace = document.getElementById('tmWorkspace').value;
  const payload = { title, goalId, workspace };
  if (impactVal) payload.impact = Number(impactVal);
  if (effortVal) payload.effortMinutes = Number(effortVal);
  payload.deadline = deadlineVal ? new Date(deadlineVal).toISOString() : null;
  payload.energyRequired = energyVal || null;

  try {
    if (editingTaskId) {
      if (recurToggleOn) {
        payload.recurrence = { enabled: true, frequency: document.getElementById('tmRecurFrequency').value, days: [...selectedWeekdays] };
      }
      await apiSend(`${API}/tasks/${editingTaskId}`, 'PATCH', payload);

      const original = editingTask;
      if (original && original.status !== statusVal) {
        await apiSend(`${API}/tasks/${editingTaskId}/status`, 'PATCH', { status: statusVal });
      }
      // Moving it out of the current workspace makes it vanish from the list,
      // so say where it went.
      const moved = original && workspaceOf(original) !== workspace;
      showToast(moved ? `Task moved to ${WORKSPACE_LABELS[workspace]}.` : 'Task updated.');
    } else {
      if (recurToggleOn) {
        payload.recurrence = { enabled: true, frequency: document.getElementById('tmRecurFrequency').value, days: [...selectedWeekdays] };
      } else {
        payload.status = statusVal;
      }
      await apiSend(`${API}/tasks`, 'POST', payload);
      showToast(workspace === currentWorkspace ? 'Task created.' : `Task created in ${WORKSPACE_LABELS[workspace]}.`);
    }
    closeTaskModal();
    refreshAllTaskViews();
  } catch (err) {
    showToast('Something went wrong saving that task.', 'danger');
  }
}));

document.getElementById('tmDeleteBtn').addEventListener('click', async () => {
  const title = document.getElementById('tmTitle').value;
  const ok = await confirmDialog('Delete task?', `"${title}" will be permanently deleted. This cannot be undone.`);
  if (!ok) return;
  await fetch(`${API}/tasks/${editingTaskId}`, { method: 'DELETE' });
  showToast('Task deleted.');
  closeTaskModal();
  refreshAllTaskViews();
});

// ================================================================
// TASKS PAGE
// ================================================================

let taskFilter = 'all';
let taskSearch = '';

async function loadTasksPageData() {
  const ws = currentWorkspace;
  const res = await fetch(`${API}/tasks?workspace=${ws}`);
  const tasks = await res.json();
  if (ws === currentWorkspace) cachedTasksAll = tasks; // drop a reply that lost a race with a workspace switch
}
async function loadTasksPage() {
  await loadTasksPageData();
  renderTaskList();
}

function isOverdue(t) {
  if (t.status !== 'pending' || !t.deadline) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return new Date(t.deadline) < startOfToday;
}

function dueLabel(t) {
  if (!t.deadline) return '';
  if (isOverdue(t)) return 'Overdue';
  const d = new Date(t.deadline);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((d - today) / 86400000);
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `Due ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

function renderTaskList() {
  const container = document.getElementById('taskListContainer');
  let list = cachedTasksAll.filter((t) => t.status !== 'template');

  if (taskFilter === 'pending') list = list.filter((t) => t.status === 'pending' && !isOverdue(t));
  else if (taskFilter === 'done') list = list.filter((t) => t.status === 'done');
  else if (taskFilter === 'overdue') list = list.filter(isOverdue);

  if (taskSearch) {
    const q = taskSearch.toLowerCase();
    list = list.filter((t) => t.title.toLowerCase().includes(q));
  }

  container.innerHTML = '';
  if (!list.length) {
    const hasAny = cachedTasksAll.some((t) => t.status !== 'template');
    container.innerHTML = emptyStateHtml({
      icon: 'check',
      title: hasAny ? 'No tasks match' : `No ${WORKSPACE_LABELS[currentWorkspace]} tasks yet`,
      message: hasAny ? 'Try a different filter or search.' : "Add your first task and I'll help plan your day.",
      actionLabel: hasAny ? null : 'Create task',
      actionId: 'tasksEmptyCreateBtn',
    });
    renderIcons(container);
    const btn = document.getElementById('tasksEmptyCreateBtn');
    if (btn) btn.addEventListener('click', () => openTaskModal());
    return;
  }

  list.forEach((t) => {
    const goal = cachedGoals.find((g) => g._id === t.goalId);
    const card = document.createElement('div');
    card.className = 'task-card';
    const metaParts = [goal ? escapeHtml(splitGoalTitle(goal).title) : 'Standalone'];
    if (t.impact) metaParts.push(`Impact ${t.impact}`);
    if (t.effortMinutes) metaParts.push(`${t.effortMinutes} min`);
    card.innerHTML = `
      <button class="task-check${t.status === 'done' ? ' done' : ''}" data-id="${t._id}" role="checkbox" aria-checked="${t.status === 'done'}" aria-label="Completed: ${escapeHtml(t.title)}" ${t.status === 'done' ? 'data-icon="check"' : ''}></button>
      <div class="task-card-body">
        <div class="task-card-title${t.status === 'done' ? ' done-text' : ''}" role="button" tabindex="0" aria-label="Edit task: ${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>
        <div class="task-card-meta">${metaParts.join(' · ')}</div>
      </div>
      <span class="task-card-due${isOverdue(t) ? ' overdue' : ''}">${dueLabel(t)}</span>
    `;
    card.addEventListener('click', (e) => {
      if (e.target.closest('.task-check')) return;
      openTaskModal(t);
    });
    container.appendChild(card);
  });

  renderIcons(container);
  container.querySelectorAll('.task-check').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const task = cachedTasksAll.find((t) => t._id === btn.dataset.id);
      const newStatus = task.status === 'done' ? 'pending' : 'done';
      await fetch(`${API}/tasks/${btn.dataset.id}/status`, { method: 'PATCH', headers: JSON_HEADERS, body: JSON.stringify({ status: newStatus }) });
      refreshAllTaskViews();
    });
  });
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
// GOALS PAGE
// ================================================================

async function loadGoalsPage() {
  const ws = currentWorkspace;
  const [goalsRes, tasksRes] = await Promise.all([
    fetch(`${API}/goals?status=active&workspace=${ws}`),
    fetch(`${API}/tasks?workspace=${ws}`),
  ]);
  const goals = await goalsRes.json();
  const allTasks = await tasksRes.json();
  if (ws !== currentWorkspace) return; // a workspace switch already started a fresher load
  cachedGoals = goals;
  renderGoalGrid(cachedGoals, allTasks);
}

function renderGoalGrid(goals, allTasks) {
  const container = document.getElementById('goalGridContainer');
  container.innerHTML = '';

  if (!goals.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'target',
      title: `No ${WORKSPACE_LABELS[currentWorkspace]} goals yet`,
      message: 'Create your first goal to start tracking progress.',
      actionLabel: 'New goal',
      actionId: 'goalsEmptyCreateBtn',
    });
    renderIcons(container);
    document.getElementById('goalsEmptyCreateBtn').addEventListener('click', openGoalModal);
    return;
  }

  goals.forEach((g) => {
    const goalTasks = allTasks.filter((t) => t.goalId === g._id && t.status !== 'template');
    const done = goalTasks.filter((t) => t.status === 'done').length;
    const total = goalTasks.length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    const { title: goalTitle, description } = splitGoalTitle(g);
    const card = document.createElement('div');
    card.className = 'goal-card';
    card.innerHTML = `
      <div class="goal-card-top">
        <div>
          <div class="goal-card-title">${escapeHtml(goalTitle)}</div>
          <span class="badge badge-primary">${g.weight} priority</span>
        </div>
        <button class="icon-btn" data-icon="trash" data-id="${g._id}" data-action="delete-goal" aria-label="Delete goal: ${escapeHtml(goalTitle)}" style="width:30px;height:30px;"></button>
      </div>
      ${description ? `<div class="goal-card-desc" role="button" tabindex="0" aria-expanded="false" title="Show full description">${escapeHtml(description)}</div>` : ''}
      <div class="goal-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${escapeHtml(goalTitle)} progress"><div class="goal-progress-fill" style="width:${pct}%"></div></div>
      <div class="goal-card-stats"><span>${total} task${total === 1 ? '' : 's'}</span><span>${done} completed</span></div>
    `;
    container.appendChild(card);
  });

  renderIcons(container);
  container.querySelectorAll('.goal-card-desc').forEach((el) =>
    el.addEventListener('click', () => el.setAttribute('aria-expanded', String(el.classList.toggle('expanded'))))
  );
  container.querySelectorAll('[data-action="delete-goal"]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const ok = await confirmDialog('Delete goal?', "Its tasks will become standalone, not deleted.");
      if (!ok) return;
      await fetch(`${API}/goals/${btn.dataset.id}`, { method: 'DELETE' });
      showToast('Goal deleted.');
      loadGoalsPage();
      loadTasksPage();
    });
  });
}

function openGoalModal() {
  document.getElementById('goalModalTitle').textContent = `New ${WORKSPACE_LABELS[currentWorkspace]} goal`;
  document.getElementById('goalModalBackdrop').classList.remove('hidden');
}
function closeGoalModal() {
  document.getElementById('goalModalBackdrop').classList.add('hidden');
  document.getElementById('gmTitle').value = '';
  document.getElementById('gmDescription').value = '';
  document.getElementById('gmWeight').value = 'Medium';
}
document.getElementById('goalsNewGoalBtn').addEventListener('click', openGoalModal);
document.getElementById('goalModalClose').addEventListener('click', closeGoalModal);
document.getElementById('gmCancelBtn').addEventListener('click', closeGoalModal);
document.getElementById('gmSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const title = document.getElementById('gmTitle').value.trim();
  if (!title) {
    setFieldError(document.getElementById('gmTitle'), 'Give the goal a title.');
    return;
  }
  try {
    await apiSend(`${API}/goals`, 'POST', {
      title,
      workspace: currentWorkspace,
      definitionOfDone: document.getElementById('gmDescription').value.trim(),
      weight: document.getElementById('gmWeight').value,
    });
    closeGoalModal();
    showToast('Goal created.');
    loadGoalsPage();
    if (currentWorkspace === 'gts') loadGtsDashboard();
  } catch (err) {
    showToast('Something went wrong creating that goal.', 'danger');
  }
}));

// ================================================================
// GTS DASHBOARD
// ================================================================
// Only reachable in the GTS workspace. Everything comes from one
// GET /dashboard call; its schedule is today's shared plan narrowed to GTS
// blocks, so the numbers here always agree with the Today page.

const GTS_PRIORITY_LIMIT = 6;

function blockMinutes(b) {
  return Math.round((new Date(b.end) - new Date(b.start)) / 60000);
}

async function loadGtsDashboard() {
  document.getElementById('gtsDate').textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  let data;
  try {
    data = await apiGet(`${API}/dashboard?workspace=gts`);
  } catch (err) {
    renderGtsDashboardUnavailable();
    return;
  }
  if (currentWorkspace !== 'gts') return; // switched away while it loaded
  const goalById = new Map(data.goals.map((g) => [g.goal._id, g.goal]));
  renderGtsStats(data);
  renderGtsSchedule(data.schedule);
  renderGtsPriorities(data.pending, data.schedule.blocks, goalById);
  renderGtsGoals(data.goals);
}

// Most likely cause: the deployed backend predates GET /dashboard.
function renderGtsDashboardUnavailable() {
  const container = document.getElementById('gtsScheduleContainer');
  container.innerHTML = emptyStateHtml({
    icon: 'alert',
    title: "Couldn't load the dashboard",
    message: 'Check that the backend is running and up to date, then reopen this page.',
  });
  renderIcons(container);
  document.getElementById('gtsPriorityContainer').innerHTML = '';
  document.getElementById('gtsGoalsContainer').innerHTML = '';
}

function renderGtsStats({ schedule, pending, completed, goals }) {
  const gtsMinutes = schedule.blocks.reduce((sum, b) => sum + blockMinutes(b), 0);
  document.getElementById('gtsStatTime').textContent = fmtDuration(gtsMinutes);
  document.getElementById('gtsStatTimeLabel').textContent = schedule.generatedAt
    ? `GTS today · of ${fmtDuration(schedule.plannedMinutes)} planned`
    : "Today isn't planned yet";

  const overdue = pending.filter(({ task }) => isOverdue(task)).length;
  document.getElementById('gtsStatPending').textContent = pending.length;
  document.getElementById('gtsStatPendingLabel').textContent = overdue ? `Pending · ${overdue} overdue` : 'Pending tasks';

  document.getElementById('gtsStatDone').textContent = completed.week;
  document.getElementById('gtsStatDoneLabel').textContent = `Done this week · ${completed.today} today`;

  const stale = goals.filter((g) => g.stale).length;
  document.getElementById('gtsStatGoals').textContent = goals.length;
  document.getElementById('gtsStatGoalsLabel').textContent = stale ? `Active goals · ${stale} stale` : 'Active goals';
}

function renderGtsSchedule(schedule) {
  const container = document.getElementById('gtsScheduleContainer');
  const { blocks, unscheduled } = schedule;
  document.getElementById('gtsScheduleBadge').textContent = `${blocks.length} block${blocks.length === 1 ? '' : 's'}`;
  container.innerHTML = '';

  if (!blocks.length) {
    container.innerHTML = !schedule.generatedAt
      ? emptyStateHtml({
          icon: 'calendar',
          title: "Today isn't planned yet",
          message: 'Plan your day to see where GTS work fits around everything else.',
          actionLabel: 'Plan my day',
          actionId: 'gtsEmptyPlanBtn',
        })
      : emptyStateHtml({
          icon: 'calendar',
          title: 'No GTS work scheduled today',
          message: unscheduled.length ? "GTS tasks are pending but didn't fit today's hours." : 'Add a GTS task, then plan your day.',
        });
  } else {
    const timeline = document.createElement('div');
    timeline.className = 'timeline';
    blocks.forEach((b) => {
      const fixed = b.reason === 'fixed commitment';
      const item = document.createElement('div');
      item.className = 'timeline-item';
      item.innerHTML = `
        <div class="timeline-rail"><div class="timeline-dot${fixed ? ' fixed' : ''}"></div><div class="timeline-line"></div></div>
        <div class="timeline-content">
          <div>
            <div class="timeline-time">${fmtBlockTime(b.start)} – ${fmtBlockTime(b.end)} · ${blockMinutes(b)} min</div>
            <div class="timeline-title" role="button" tabindex="0" data-id="${b.taskId}" aria-label="Edit task: ${escapeHtml(b.title || 'untitled')}">${escapeHtml(b.title || '(untitled)')}</div>
            ${fixed ? '<div class="timeline-tags"><span class="badge">Fixed commitment</span></div>' : ''}
          </div>
        </div>
      `;
      timeline.appendChild(item);
    });
    container.appendChild(timeline);
  }

  if (unscheduled.length) {
    const head = document.createElement('p');
    head.className = 'dash-subhead';
    head.textContent = "Didn't fit today";
    const ul = document.createElement('ul');
    ul.className = 'unscheduled-list';
    unscheduled.forEach((u) => {
      const li = document.createElement('li');
      li.className = 'unscheduled-item';
      li.innerHTML = `<span class="u-title">${escapeHtml(u.title || '(untitled)')}</span><span class="u-reason">${escapeHtml(u.reason || '')}</span>`;
      ul.appendChild(li);
    });
    container.append(head, ul);
  }

  renderIcons(container);
  const planBtn = document.getElementById('gtsEmptyPlanBtn');
  if (planBtn) planBtn.addEventListener('click', runPlanDay);
  container.querySelectorAll('.timeline-title[data-id]').forEach((el) =>
    el.addEventListener('click', () => openTaskModalById(el.dataset.id))
  );
}

function renderGtsPriorities(pending, blocks, goalById) {
  const container = document.getElementById('gtsPriorityContainer');
  container.innerHTML = '';

  if (!pending.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'check',
      title: 'Nothing pending for GTS',
      message: 'Add the next thing the business needs from you.',
      actionLabel: 'New task',
      actionId: 'gtsEmptyNewTaskBtn',
    });
    renderIcons(container);
    document.getElementById('gtsEmptyNewTaskBtn').addEventListener('click', () => openTaskModal());
    return;
  }

  const startByTaskId = new Map(blocks.map((b) => [b.taskId, b.start]));
  const list = document.createElement('div');
  list.className = 'task-list';
  pending.slice(0, GTS_PRIORITY_LIMIT).forEach(({ task: t }) => {
    const goal = t.goalId ? goalById.get(t.goalId) : null;
    const metaParts = [goal ? escapeHtml(splitGoalTitle(goal).title) : 'Standalone'];
    if (t.effortMinutes) metaParts.push(`${t.effortMinutes} min`);
    const start = startByTaskId.get(t._id);
    if (start) metaParts.push(`Today ${fmtBlockTime(start)}`);
    const card = document.createElement('div');
    card.className = 'task-card';
    card.innerHTML = `
      <button class="task-check" data-id="${t._id}" role="checkbox" aria-checked="false" aria-label="Completed: ${escapeHtml(t.title)}"></button>
      <div class="task-card-body">
        <div class="task-card-title" role="button" tabindex="0" aria-label="Edit task: ${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>
        <div class="task-card-meta">${metaParts.join(' · ')}</div>
      </div>
      <span class="task-card-due${isOverdue(t) ? ' overdue' : ''}">${dueLabel(t)}</span>
    `;
    card.addEventListener('click', (e) => {
      if (e.target.closest('.task-check')) return;
      openTaskModal(t);
    });
    card.querySelector('.task-check').addEventListener('click', async (e) => {
      e.stopPropagation();
      await fetch(`${API}/tasks/${t._id}/status`, { method: 'PATCH', headers: JSON_HEADERS, body: JSON.stringify({ status: 'done' }) });
      showToast('Task marked complete.');
      refreshAllTaskViews();
    });
    list.appendChild(card);
  });
  container.appendChild(list);

  if (pending.length > GTS_PRIORITY_LIMIT) {
    const caption = document.createElement('p');
    caption.className = 'dash-caption';
    caption.textContent = `Top ${GTS_PRIORITY_LIMIT} of ${pending.length}, highest priority first.`;
    container.appendChild(caption);
  }
}

function renderGtsGoals(goals) {
  const container = document.getElementById('gtsGoalsContainer');
  if (!goals.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'target',
      title: 'No GTS goals yet',
      message: "Goals give GTS tasks their priority weight, so the planner knows what matters most.",
      actionLabel: 'New goal',
      actionId: 'gtsEmptyNewGoalBtn',
    });
    renderIcons(container);
    document.getElementById('gtsEmptyNewGoalBtn').addEventListener('click', openGoalModal);
    return;
  }

  container.innerHTML = `<div class="dash-goal-list">${goals
    .map(({ goal, total, done, stale }) => {
      const { title } = splitGoalTitle(goal);
      const pct = total ? Math.round((done / total) * 100) : 0;
      return `
        <div class="dash-goal">
          <div class="dash-goal-top">
            <span class="dash-goal-title">${escapeHtml(title)}</span>
            <span class="badge badge-primary">${escapeHtml(goal.weight)}</span>
          </div>
          <div class="goal-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${escapeHtml(title)} progress"><div class="goal-progress-fill" style="width:${pct}%"></div></div>
          <div class="goal-card-stats">
            <span>${done} of ${total} task${total === 1 ? '' : 's'} done</span>
            ${stale ? '<span class="dash-stale">No activity in 3+ weeks</span>' : ''}
          </div>
        </div>
      `;
    })
    .join('')}</div>`;
}

document.getElementById('gtsNewTaskBtn').addEventListener('click', () => openTaskModal());
document.getElementById('gtsPlanDayBtn').addEventListener('click', runPlanDay);
document.getElementById('gtsAllTasksBtn').addEventListener('click', () => showPage('tasks', { focus: true }));
document.getElementById('gtsAllGoalsBtn').addEventListener('click', () => showPage('goals', { focus: true }));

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
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} failed with ${res.status}`);
  return res.json();
}

function renderNewsUnavailable(err) {
  console.error('[news]', err);
  const notDeployed = /failed with 404/.test(err.message);
  document.getElementById('newsDigest').innerHTML = `
    <div class="digest-running warn">
      ${notDeployed
        ? `The backend at ${escapeHtml(API.replace(/\/api$/, ''))} doesn't have the Intelligence feature yet — redeploy the backend (and run npm install) to enable it.`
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
    const res = await fetch(`${API}/news/refresh`, { method: 'POST' });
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
  const [prefsRes, sourcesRes] = await Promise.all([fetch(`${API}/news/preferences`), fetch(`${API}/news/sources`)]);
  const prefs = await prefsRes.json();
  const sources = await sourcesRes.json();
  renderNewsPrefs(prefs, sources);
  document.getElementById('newsPrefsBackdrop').classList.remove('hidden');
}

async function patchNewsPrefs(body) {
  try {
    const prefs = await apiSend(`${API}/news/preferences`, 'PATCH', body);
    const sources = await (await fetch(`${API}/news/sources`)).json();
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
        const fresh = await (await fetch(`${API}/news/sources`)).json();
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

async function loadNotesPage() {
  const url = noteSearch ? `${API}/notes?q=${encodeURIComponent(noteSearch)}` : `${API}/notes`;
  const res = await fetch(url);
  cachedNotes = await res.json();
  renderNoteGrid();
}

function renderNoteGrid() {
  const container = document.getElementById('noteGridContainer');
  container.innerHTML = '';

  if (!cachedNotes.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'note',
      title: noteSearch ? 'No notes match' : 'No notes yet',
      message: noteSearch ? 'Try a different search.' : 'Write one here, or tell Varsha "note that…" in Chat.',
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

function localDateString() {
  return new Date().toLocaleDateString('en-CA');
}

function fmtMoney(amount) {
  const abs = Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return `${amount < 0 ? '−' : ''}Rs ${abs}`;
}

let financeMonth = localDateString().slice(0, 7);
let financeFilter = 'all';
let cachedTransactions = [];
let editingTransactionId = null;
let txType = 'expense';

async function loadFinancePage() {
  const [txRes, summaryRes] = await Promise.all([
    fetch(`${API}/finance/transactions?month=${financeMonth}`),
    fetch(`${API}/finance/summary?month=${financeMonth}`),
  ]);
  cachedTransactions = await txRes.json();
  const summary = await summaryRes.json();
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
      message: hasAny ? 'Try a different filter.' : 'Add one here, or tell Varsha "spent 500 on lunch" in Chat.',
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
          <div class="goal-progress-track"><div class="goal-progress-fill" style="width:${pct}%"></div></div>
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
// The backend only ever plans "today" -- there's no multi-day scheduling
// endpoint. Tomorrow/Week honestly say so rather than showing fake data.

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

  if (calendarTab !== 'today') {
    container.innerHTML = emptyStateHtml({
      icon: 'calendar',
      title: 'Not available yet',
      message: 'The planner currently schedules one day at a time -- a multi-day calendar view will come later.',
    });
    renderIcons(container);
    return;
  }

  const res = await fetch(`${API}/schedule/today`);
  const schedule = await res.json();
  const blocks = schedule.blocks || [];

  if (!blocks.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'calendar',
      title: 'Nothing scheduled today',
      message: schedule.generatedAt ? "Nothing fit in today's hours." : 'Plan your day from the Today page first.',
    });
    renderIcons(container);
    return;
  }

  container.innerHTML = '';
  blocks.forEach((b) => {
    const row = document.createElement('div');
    row.className = 'timeline-item';
    row.innerHTML = `
      <div class="timeline-rail"><div class="timeline-dot${b.reason === 'fixed commitment' ? ' fixed' : ''}"></div><div class="timeline-line"></div></div>
      <div class="timeline-content">
        <div>
          <div class="timeline-time">${fmtBlockTime(b.start)} – ${fmtBlockTime(b.end)}</div>
          <div class="timeline-title">${escapeHtml(b.title || '(untitled)')}</div>
          ${workspaceTagHtml(b)}
          ${b.reason === 'fixed commitment' ? '<span class="badge">Fixed commitment</span>' : ''}
        </div>
      </div>
    `;
    container.appendChild(row);
  });
}

// ================================================================
// SETTINGS PAGE
// ================================================================

async function loadSettingsPage() {
  await loadCapacity();
  await loadSessionsList();
}

async function loadCapacity() {
  const res = await fetch(`${API}/capacity/today`);
  const data = await res.json();
  cachedCapacityHours = data.hours != null ? data.hours : null;
  if (data.hours != null) document.getElementById('capacityInput').value = data.hours;
}
document.getElementById('setCapacityBtn').addEventListener('click', async () => {
  const hours = Number(document.getElementById('capacityInput').value);
  if (!hours && hours !== 0) return;
  await fetch(`${API}/capacity/today`, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ hours }) });
  cachedCapacityHours = hours;
  showToast('Capacity saved.');
});

document.getElementById('eveningReviewBtn').addEventListener('click', async () => {
  await fetch(`${API}/reviews/evening`, { method: 'POST' });
  showToast('Evening review sent to Chat.');
});
document.getElementById('weeklyReviewBtn').addEventListener('click', async () => {
  await fetch(`${API}/reviews/weekly`, { method: 'POST' });
  showToast('Weekly review sent to Chat.');
});

document.getElementById('newChatBtn').addEventListener('click', () => {
  switchToSession(crypto.randomUUID());
  showToast('Started a new chat.');
});
document.getElementById('deleteChatBtn').addEventListener('click', async () => {
  const ok = await confirmDialog('Delete this conversation?', 'This cannot be undone.');
  if (!ok) return;
  await fetch(`${API}/sessions/${currentSessionId}`, { method: 'DELETE' });
  switchToSession(crypto.randomUUID());
  showToast('Conversation deleted.');
});

async function loadSessionsList() {
  const res = await fetch(`${API}/sessions`);
  const sessions = await res.json();
  const list = document.getElementById('sessionsList');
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
      await fetch(`${API}/sessions/${btn.dataset.id}`, { method: 'DELETE' });
      if (btn.dataset.id === currentSessionId) switchToSession(crypto.randomUUID());
      loadSessionsList();
    });
  });
}

// ================================================================
// CHAT
// ================================================================

const feedEl = document.getElementById('feed');
const chatScrollEl = document.getElementById('chatScroll');
const renderedIds = new Set();

async function fetchFeedSources() {
  const [messagesRes, notificationsRes] = await Promise.all([
    fetch(`${API}/messages?sessionId=${currentSessionId}`),
    fetch(`${API}/notifications?sessionId=${currentSessionId}`),
  ]);
  return { messages: await messagesRes.json(), notifications: await notificationsRes.json() };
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
async function refreshFeed(options = {}) {
  const { messages, notifications } = await fetchFeedSources();
  const timeline = buildTimeline(messages, notifications);
  if (timeline.length === 0 && feedEl.children.length === 0) {
    feedEl.innerHTML = '<p class="empty-feed">Ask Varsha anything — try "Done, I contacted 10 teams."</p>';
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
    data = await apiSend(`${API}/messages`, 'POST', { text, sessionId: currentSessionId, workspace: currentWorkspace });
  } catch (err) {
    const pending = [...feedEl.querySelectorAll('.bubble.user.pending')].find((p) => p.textContent === text);
    if (pending) pending.remove();
    messageInput.value = text; // give the text back so it isn't lost
    autoGrow();
    showToast("Message didn't send — check your connection and try again.", 'danger');
    return null;
  } finally {
    hideTypingIndicator();
  }
  await refreshFeed({ forceScroll: true });
  // A chat message can create/change/delete a task, note, or money record,
  // or change the schedule -- keep every other page's data in sync.
  refreshAllTaskViews();
  loadNotesPage();
  loadFinancePage();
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
    if (voice.listening && ctx.state === 'running') setVoiceStatus('Listening…');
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
  const res = await fetch(`${API}/voice/transcribe`, { method: 'POST', body: form });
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
// quiet pause, or when you say "stop").

const WAKE_SESSION_IDLE_MS = 8000;
const END_SESSION_PATTERN = /^(stop|cancel|never ?mind|that'?s all|that is all|good ?bye|bye,? sairaa?)[.!]?$/i;
const voice = { on: false, origin: null, id: 0, idleTimer: null, listening: false };

function setVoiceStatus(text) { voiceStatus.textContent = text; }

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
  setVoiceStatus('Starting microphone…');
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
  setVoiceStatus(mic.ctx.state === 'running' ? 'Listening…' : 'Click anywhere on the page to start talking');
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
  setVoiceStatus('Thinking…');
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
  setVoiceStatus('Thinking…');
  const reply = await sendTextMessage(text);
  if (id !== voice.id) return;
  if (reply) await speakReply(reply);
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
  setVoiceStatus('');
  if (wake.enabled) startWakeStandby();
  else releaseMic();
  updateWakeUi();
}

function speakReply(text) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) { resolve(); return; }
    setVoiceStatus('Speaking…');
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

function onWakeWord(match) {
  if (voice.on) return;
  showPage('chat');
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
// INITIAL LOAD
// ================================================================

renderIcons(document);
renderTodayHeader();
applyWorkspaceUi();
// Open the page named in the URL (#tasks, #finance...), e.g. after a refresh.
const initialPage = location.hash.slice(1);
if (PAGES.includes(initialPage) && initialPage !== 'today') showPage(initialPage, { push: false });
refreshFeed();
loadCapacity().then(loadTodayPage);
loadGoalsPage();
// Today's timeline "Edit" action reads full task details from this cache,
// so it has to be warm before the Tasks page is ever opened.
loadTasksPageData();

wake.enabled = loadWakePreference();
updateWakeUi();
if (wake.enabled) startWakeStandby();

setInterval(refreshFeed, 5000);
