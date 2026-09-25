// GTS workspace UI: the dashboard, Leads (with lead research), Content,
// Products (photos + SEO) and the business profile. Loaded after app.js and
// built on its helpers (API, apiGet, escapeHtml, showToast, confirmDialog,
// emptyStateHtml, renderIcons, withBusy, setFieldError, openTaskModal,
// refreshAllTaskViews, showPage...). Everything here drafts, plans and
// records -- nothing is sent, posted or published on the user's behalf.

// ================================================================
// SHARED
// ================================================================

// Like apiSend, but surfaces the server's own error message (400s here are
// written for people: "That phone number doesn't look right.").
async function gtsApi(method, path, body) {
  const opts = { method };
  if (body instanceof FormData) opts.body = body;
  else if (body !== undefined) {
    opts.headers = JSON_HEADERS;
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${API}${path}`, opts);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw Object.assign(new Error((data && data.error) || `Something went wrong (${res.status}).`), { status: res.status, data });
  }
  return data;
}

const LEAD_STATUS_LABELS = { new: 'New', contacted: 'Contacted', replied: 'Replied', quoted: 'Quoted', negotiating: 'Negotiating', won: 'Won', lost: 'Lost' };
const OPEN_LEAD_STATUSES = ['new', 'contacted', 'replied', 'quoted', 'negotiating'];
const CONTENT_STATUS_LABELS = { idea: 'Idea', planned: 'Planned', ready_for_creation: 'Ready for creation', created: 'Created', scheduled: 'Scheduled', published: 'Published' };
const FORMAT_LABELS = { post: 'Post', carousel: 'Carousel', reel: 'Reel', story: 'Story', blog: 'Blog', article: 'Article' };
const PLATFORM_LABELS = { instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn', youtube: 'YouTube', website: 'Website', whatsapp: 'WhatsApp', other: 'Other' };
const VIDEO_FORMATS = ['reel', 'story'];

let gtsCurrency = 'Rs';
let gtsProducts = [];

// escapeHtml (app.js) leaves quotes alone, which is fine for text but not
// inside an attribute: AI- or user-written text (alt text, names) could
// close the attribute. Every attribute value here goes through this.
function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function statusPill(status, labels) {
  return `<span class="status-pill status-${escapeAttr(status)}">${escapeHtml(labels[status] || status)}</span>`;
}

function gtsMoney(n) {
  return `${gtsCurrency} ${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

// ---------- dates ----------
// Due dates (follow-ups, content days) are stored as UTC midnight of the
// calendar day, so their day is read from the ISO string, not local time.
function dueDay(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : '';
}
function shiftDay(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function fmtDay(dateStr) {
  if (!dateStr) return '';
  const today = localDateString();
  if (dateStr === today) return 'Today';
  if (dateStr === shiftDay(today, 1)) return 'Tomorrow';
  if (dateStr === shiftDay(today, -1)) return 'Yesterday';
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
}
function fmtWhen(date) {
  return date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
}
// { text, cls } for a follow-up / due date relative to today.
function dueInfo(date, prefix = '') {
  if (!date) return { text: '', cls: 'none' };
  const day = dueDay(date);
  const today = localDateString();
  if (day < today) return { text: `Overdue · ${fmtDay(day)}`, cls: 'overdue' };
  if (day === today) return { text: `${prefix}Today`.trim(), cls: 'today' };
  return { text: `${prefix}${fmtDay(day)}`.trim(), cls: '' };
}

// ---------- modals ----------
// Every GTS modal: [data-dismiss] (the X, and Escape via app.js) closes it.
function gtsModal(id) {
  const backdrop = document.getElementById(id);
  const api = {
    open: () => backdrop.classList.remove('hidden'),
    close: () => backdrop.classList.add('hidden'),
    isOpen: () => !backdrop.classList.contains('hidden'),
  };
  backdrop.querySelectorAll('[data-dismiss]').forEach((el) => el.addEventListener('click', api.close));
  return api;
}

function linesOf(value) {
  return value.split('\n').map((s) => s.trim()).filter(Boolean);
}

async function ensureProducts() {
  if (gtsProducts.length) return gtsProducts;
  try {
    gtsProducts = await gtsApi('GET', '/products');
  } catch (err) {
    gtsProducts = [];
  }
  return gtsProducts;
}

function productImageSrc(product, image) {
  return image.url || `${API}/products/${product._id}/images/${image.imageId}`;
}

// After anything that can create/finish/remove tasks: the plan and the GTS
// pages can all change at once.
function refreshGtsViews() {
  const page = currentPageName();
  if (page === 'leads') loadLeadsPage();
  if (page === 'content') loadContentPage();
  if (page === 'products') loadProductsPage();
  refreshAllTaskViews();
}

// ================================================================
// GTS DASHBOARD
// ================================================================
// Everything comes from one GET /dashboard call; its schedule is today's
// shared plan narrowed to GTS blocks, so the numbers always agree with the
// Today page, and the business sections are the same snapshot chat sees.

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
  if (data.currency) gtsCurrency = data.currency;
  const goalById = new Map(data.goals.map((g) => [g.goal._id, g.goal]));
  document.getElementById('gtsProfileNotice').classList.toggle('hidden', data.profileSaved !== false);
  renderGtsStats(data);
  renderGtsSchedule(data.schedule);
  renderGtsPriorities(data.pending, data.schedule.blocks, goalById);
  renderGtsGoals(data.goals);
  if (data.sales) {
    renderGtsSales(data.sales);
    renderGtsFunnel(data.sales.funnel);
    renderGtsContent(data.content);
    renderGtsSeo(data.seo);
  }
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
  ['gtsPriorityContainer', 'gtsGoalsContainer', 'gtsSalesKpis', 'gtsFollowUps', 'gtsFunnel', 'gtsContentKpis', 'gtsReadyContent', 'gtsUpcomingContent', 'gtsSeoKpis', 'gtsSeoList'].forEach(
    (id) => (document.getElementById(id).innerHTML = '')
  );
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
            <div class="timeline-title" role="button" tabindex="0" data-id="${b.taskId}" aria-label="Edit task: ${escapeAttr(b.title || 'untitled')}">${escapeHtml(b.title || '(untitled)')}</div>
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
    if (TASK_CATEGORY_LABELS[t.category]) metaParts.unshift(TASK_CATEGORY_LABELS[t.category]);
    if (t.effortMinutes) metaParts.push(`${t.effortMinutes} min`);
    const start = startByTaskId.get(t._id);
    if (start) metaParts.push(`Today ${fmtBlockTime(start)}`);
    const card = document.createElement('div');
    card.className = 'task-card';
    card.innerHTML = `
      <button class="task-check" data-id="${t._id}" role="checkbox" aria-checked="false" aria-label="Completed: ${escapeAttr(t.title)}"></button>
      <div class="task-card-body">
        <div class="task-card-title" role="button" tabindex="0" aria-label="Edit task: ${escapeAttr(t.title)}">${escapeHtml(t.title)}</div>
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
      refreshGtsViews();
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
      message: 'Goals give GTS tasks their priority weight, so the planner knows what matters most.',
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
          <div class="goal-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${escapeAttr(title)} progress"><div class="goal-progress-fill" style="width:${pct}%"></div></div>
          <div class="goal-card-stats">
            <span>${done} of ${total} task${total === 1 ? '' : 's'} done</span>
            ${stale ? '<span class="dash-stale">No activity in 3+ weeks</span>' : ''}
          </div>
        </div>
      `;
    })
    .join('')}</div>`;
}

function kpisHtml(items) {
  return items
    .map(([label, value]) => `<div class="dash-kpi"><div class="dash-kpi-value">${escapeHtml(value)}</div><div class="dash-kpi-label">${escapeHtml(label)}</div></div>`)
    .join('');
}

// rows: [{ id, title, meta, side (html) }]; onClick(id)
function renderDashList(container, rows, emptyText, onClick) {
  if (!rows.length) {
    container.innerHTML = `<p class="dash-empty">${escapeHtml(emptyText)}</p>`;
    return;
  }
  container.innerHTML = `<div class="dash-list">${rows
    .map(
      (r) => `
      <button type="button" class="dash-item" data-id="${escapeAttr(r.id)}">
        <span class="dash-item-main">
          <span class="dash-item-title">${escapeHtml(r.title)}</span>
          ${r.meta ? `<span class="dash-item-meta">${escapeHtml(r.meta)}</span>` : ''}
        </span>
        <span class="dash-item-side">${r.side || ''}</span>
      </button>`
    )
    .join('')}</div>`;
  container.querySelectorAll('.dash-item').forEach((el) => el.addEventListener('click', () => onClick(el.dataset.id)));
}

function renderGtsSales(sales) {
  const open = OPEN_LEAD_STATUSES.reduce((n, s) => n + (sales.byStatus[s] || 0), 0);
  document.getElementById('gtsSalesKpis').innerHTML = kpisHtml([
    ['Open leads', String(open)],
    ['In quotes / talks', gtsMoney(sales.pipelineValue)],
    ['Won this month', sales.wonThisMonth.count ? `${sales.wonThisMonth.count} · ${gtsMoney(sales.wonThisMonth.value)}` : '0'],
  ]);
  const rows = sales.followUpsDue.map((l) => {
    const due = dueInfo(l.nextFollowUpAt);
    return { id: l._id, title: l.name, side: `<span class="due-label ${due.cls}">${escapeHtml(due.text)}</span>${statusPill(l.status, LEAD_STATUS_LABELS)}` };
  });
  let empty = sales.total ? 'No follow-ups due today.' : 'No leads yet — add one or use Find leads.';
  if (sales.unscheduledCount) empty += ` ${sales.unscheduledCount} open lead${sales.unscheduledCount === 1 ? ' has' : 's have'} no follow-up scheduled.`;
  const container = document.getElementById('gtsFollowUps');
  renderDashList(container, rows, empty, openLeadModal);
  if (rows.length && sales.followUpsDueCount > rows.length) {
    container.insertAdjacentHTML('beforeend', `<p class="dash-caption">${sales.followUpsDueCount - rows.length} more due.</p>`);
  }
}

// One series (lead count by stage), so no legend: each row names its stage,
// shows its count, and the share of the previous stage that made it here.
function renderGtsFunnel(funnel) {
  const container = document.getElementById('gtsFunnel');
  const total = funnel[0] ? funnel[0].count : 0;
  const won = funnel[funnel.length - 1] ? funnel[funnel.length - 1].count : 0;
  document.getElementById('gtsFunnelBadge').textContent = total ? `${Math.round((won / total) * 100)}% won` : 'No leads yet';
  if (!total) {
    container.innerHTML = '<p class="dash-empty">The funnel fills in as leads move from contacted to won.</p>';
    return;
  }
  container.innerHTML = `<div class="funnel">${funnel
    .map((step, i) => {
      const prev = i > 0 ? funnel[i - 1].count : null;
      const rate = prev ? Math.round((step.count / prev) * 100) : null;
      const width = (step.count / total) * 100;
      const detail = `${step.label}: ${step.count} lead${step.count === 1 ? '' : 's'}${rate !== null ? ` — ${rate}% of ${funnel[i - 1].label.toLowerCase()}` : ''}, ${Math.round(width)}% of all leads`;
      return `
        <div class="funnel-row" tabindex="0" title="${escapeAttr(detail)}" aria-label="${escapeAttr(detail)}">
          <span class="funnel-label">${escapeHtml(step.label)}</span>
          <span class="funnel-track"><span class="funnel-bar${step.count ? ' nonzero' : ''}" style="width:${width}%"></span></span>
          <span class="funnel-value">${step.count}${rate !== null ? `<span class="funnel-rate">${rate}%</span>` : ''}</span>
        </div>`;
    })
    .join('')}</div>`;
}

function contentMeta(c) {
  return [FORMAT_LABELS[c.format], PLATFORM_LABELS[c.platform]].filter(Boolean).join(' · ');
}

function renderGtsContent(content) {
  document.getElementById('gtsContentKpis').innerHTML = kpisHtml([
    ['Ready for creation', String(content.byStatus.ready_for_creation || 0)],
    ['Planned / ideas', String((content.byStatus.planned || 0) + (content.byStatus.idea || 0))],
    ['Published, 30 days', String(content.publishedLast30Days)],
    ['Enquiries, 30 days', String(content.enquiriesLast30Days)],
  ]);
  const row = (c) => ({ id: c._id, title: c.title, meta: contentMeta(c), side: c.scheduledFor ? `<span class="due-label">${escapeHtml(fmtDay(dueDay(c.scheduledFor)))}</span>` : '' });
  renderDashList(document.getElementById('gtsReadyContent'), content.readyForCreation.map(row), 'Nothing waiting to be made.', openContentModal);
  renderDashList(
    document.getElementById('gtsUpcomingContent'),
    content.upcoming.map((c) => ({ ...row(c), side: `<span class="due-label">${escapeHtml(fmtDay(dueDay(c.scheduledFor)))}</span>${statusPill(c.status, CONTENT_STATUS_LABELS)}` })),
    content.total ? 'Nothing scheduled for the next 7 days.' : 'No content yet — try Plan with AI.',
    openContentModal
  );
}

function renderGtsSeo(seo) {
  document.getElementById('gtsSeoKpis').innerHTML = kpisHtml([
    ['Products', String(seo.total)],
    ['Average SEO', seo.averageScore != null ? `${seo.averageScore}%` : '—'],
    ['Need work', String(seo.incompleteCount)],
  ]);
  renderDashList(
    document.getElementById('gtsSeoList'),
    seo.incomplete.map((p) => ({
      id: p._id,
      title: p.name,
      meta: `Missing: ${p.missing.slice(0, 3).join(', ')}${p.missing.length > 3 ? '…' : ''}`,
      side: `<span class="meter" aria-hidden="true"><span class="meter-fill" style="width:${p.score}%"></span></span><span>${p.score}%</span>`,
    })),
    seo.total ? "Every product's SEO is complete." : 'No products yet — add your first one on the Products page.',
    openProductModal
  );
}

document.getElementById('gtsNewTaskBtn').addEventListener('click', () => openTaskModal());
document.getElementById('gtsPlanDayBtn').addEventListener('click', runPlanDay);
document.getElementById('gtsAllTasksBtn').addEventListener('click', () => showPage('tasks', { focus: true }));
document.getElementById('gtsAllGoalsBtn').addEventListener('click', () => showPage('goals', { focus: true }));
document.querySelectorAll('[data-goto]').forEach((btn) => btn.addEventListener('click', () => showPage(btn.dataset.goto, { focus: true })));

// ================================================================
// BUSINESS PROFILE
// ================================================================

const profileModal = gtsModal('profileModalBackdrop');

async function openProfileModal() {
  let p;
  try {
    p = await gtsApi('GET', '/business/profile');
  } catch (err) {
    showToast(err.message, 'danger');
    return;
  }
  const set = (id, value) => (document.getElementById(id).value = value == null ? '' : value);
  set('bpName', p.name);
  set('bpShort', p.shortName);
  set('bpIndustry', p.industry);
  set('bpDescription', p.description);
  set('bpSports', (p.sports || []).join(', '));
  set('bpLocations', (p.locations || []).join(', '));
  set('bpCustomers', (p.targetCustomers || []).join(', '));
  set('bpPricing', p.pricingNotes);
  set('bpVoice', p.brandVoice);
  set('bpWebsite', p.website);
  set('bpSocial', (p.socialLinks || []).join(', '));
  set('bpCurrency', p.currency);
  set('bpFollowUp', p.followUpDays);
  profileModal.open();
}

document.getElementById('bpCancelBtn').addEventListener('click', profileModal.close);
document.getElementById('bpSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const v = (id) => document.getElementById(id).value;
  try {
    const saved = await gtsApi('PUT', '/business/profile', {
      name: v('bpName'),
      shortName: v('bpShort'),
      industry: v('bpIndustry'),
      description: v('bpDescription'),
      sports: v('bpSports'),
      locations: v('bpLocations'),
      targetCustomers: v('bpCustomers'),
      pricingNotes: v('bpPricing'),
      brandVoice: v('bpVoice'),
      website: v('bpWebsite'),
      socialLinks: v('bpSocial'),
      currency: v('bpCurrency'),
      followUpDays: v('bpFollowUp'),
    });
    gtsCurrency = saved.currency || gtsCurrency;
    profileModal.close();
    showToast('Business profile saved.');
    if (currentPageName() === 'gts') loadGtsDashboard();
  } catch (err) {
    if (/website/i.test(err.message)) setFieldError(document.getElementById('bpWebsite'), err.message);
    else if (/follow-up/i.test(err.message)) setFieldError(document.getElementById('bpFollowUp'), err.message);
    else showToast(err.message, 'danger');
  }
}));
['gtsProfileBtn', 'gtsProfileNoticeBtn', 'settingsProfileBtn'].forEach((id) => document.getElementById(id).addEventListener('click', openProfileModal));

// ================================================================
// LEADS
// ================================================================

let leadStatusFilter = 'open';
let leadSearch = '';
let cachedLeads = [];

async function loadLeadsPage() {
  const params = new URLSearchParams();
  if (leadStatusFilter) params.set('status', leadStatusFilter);
  if (leadSearch) params.set('q', leadSearch);
  const container = document.getElementById('leadListContainer');
  try {
    cachedLeads = await gtsApi('GET', `/leads?${params}`);
  } catch (err) {
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load leads", message: 'Check that the backend is running and up to date.' });
    renderIcons(container);
    return;
  }
  renderLeadList();
}

function leadFollowUpHtml(lead) {
  if (lead.nextFollowUpAt) {
    const due = dueInfo(lead.nextFollowUpAt, 'Follow up ');
    return `<span class="due-label ${due.cls}">${escapeHtml(due.text)}</span>`;
  }
  if (OPEN_LEAD_STATUSES.includes(lead.status)) return '<span class="due-label none">No follow-up</span>';
  return '';
}

function renderLeadList() {
  const container = document.getElementById('leadListContainer');
  container.innerHTML = '';
  if (!cachedLeads.length) {
    const filtered = leadSearch || (leadStatusFilter && leadStatusFilter !== 'open');
    container.innerHTML = emptyStateHtml({
      icon: 'users',
      title: filtered ? 'No leads match' : 'No open leads',
      message: filtered ? 'Try a different filter or search.' : 'Add one by hand, or paste a directory or league page into Find leads.',
      actionLabel: filtered ? null : 'Find leads',
      actionId: 'leadsEmptyResearchBtn',
    });
    renderIcons(container);
    const btn = document.getElementById('leadsEmptyResearchBtn');
    if (btn) btn.addEventListener('click', openResearchModal);
    return;
  }
  // Soonest follow-up first; leads with nothing scheduled after, newest first.
  const sorted = [...cachedLeads].sort((a, b) => {
    if (a.nextFollowUpAt && b.nextFollowUpAt) return new Date(a.nextFollowUpAt) - new Date(b.nextFollowUpAt);
    if (a.nextFollowUpAt || b.nextFollowUpAt) return a.nextFollowUpAt ? -1 : 1;
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });
  sorted.forEach((lead) => {
    const row = document.createElement('div');
    row.className = 'gts-row';
    row.setAttribute('role', 'button');
    row.tabIndex = 0;
    row.setAttribute('aria-label', `Open lead: ${lead.name}`);
    const meta = [lead.sport, lead.location, lead.contactPerson || lead.phone || lead.email].filter(Boolean).join(' · ');
    row.innerHTML = `
      <div class="gts-row-main">
        <div class="gts-row-title"><span>${escapeHtml(lead.name)}</span>${lead.priority === 'high' ? '<span class="badge badge-primary">High</span>' : ''}${lead.source === 'research' ? '<span class="badge">Researched</span>' : ''}</div>
        <div class="gts-row-meta">${escapeHtml(meta || 'No details yet')}</div>
      </div>
      <div class="gts-row-side">${leadFollowUpHtml(lead)}${statusPill(lead.status, LEAD_STATUS_LABELS)}</div>
    `;
    row.addEventListener('click', () => openLeadModal(lead._id));
    container.appendChild(row);
  });
}

document.querySelectorAll('#leadFilterTabs .filter-tab').forEach((btn) =>
  btn.addEventListener('click', () => {
    leadStatusFilter = btn.dataset.status;
    document.querySelectorAll('#leadFilterTabs .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
    loadLeadsPage();
  })
);
let leadSearchTimer = null;
document.getElementById('leadSearchInput').addEventListener('input', (e) => {
  clearTimeout(leadSearchTimer);
  leadSearchTimer = setTimeout(() => {
    leadSearch = e.target.value.trim();
    loadLeadsPage();
  }, 250);
});

// ---------- lead modal ----------

const leadModal = gtsModal('leadModalBackdrop');
let editingLead = null;

async function openLeadModal(id) {
  editingLead = null;
  if (id) {
    try {
      editingLead = await gtsApi('GET', `/leads/${id}`);
    } catch (err) {
      showToast(err.message, 'danger');
      return;
    }
  }
  const l = editingLead || {};
  const set = (fieldId, value) => (document.getElementById(fieldId).value = value == null ? '' : value);
  set('lmName', l.name);
  set('lmSport', l.sport);
  set('lmLocation', l.location);
  set('lmContact', l.contactPerson);
  set('lmPhone', l.phone);
  set('lmEmail', l.email);
  set('lmWebsite', l.website);
  set('lmSocial', (l.socialLinks || []).join('\n'));
  set('lmStatus', l.status || 'new');
  set('lmPriority', l.priority || 'medium');
  set('lmDeal', l.dealValue);
  set('lmNotes', l.notes);
  document.getElementById('lmDealLabel').textContent = `Quote / order value (${gtsCurrency})`;
  document.getElementById('leadModalTitle').textContent = editingLead ? editingLead.name : 'Add lead';
  document.getElementById('lmSaveBtn').textContent = editingLead ? 'Save changes' : 'Add lead';
  document.getElementById('lmDeleteBtn').classList.toggle('hidden', !editingLead);
  renderLeadFollowUp();
  renderLeadMeta();
  leadModal.open();
}

function renderLeadFollowUp() {
  const l = editingLead;
  const closed = l && ['won', 'lost'].includes(l.status);
  const date = document.getElementById('lmFollowUpDate');
  const hint = document.getElementById('lmFollowUpHint');
  document.getElementById('lmScheduleBtn').classList.toggle('hidden', !l || closed);
  document.getElementById('lmLogContactBtn').classList.toggle('hidden', !l);
  date.disabled = Boolean(closed);
  if (!l) {
    document.getElementById('lmFollowUpLabel').textContent = 'First contact on';
    date.value = localDateString();
    hint.textContent = 'A "Contact" task goes into your plan for that day. Clear the date to skip it.';
    return;
  }
  document.getElementById('lmFollowUpLabel').textContent = 'Next follow-up';
  date.value = dueDay(l.nextFollowUpAt);
  const pendingTask = (l.tasks || []).find((t) => t.status === 'pending');
  if (closed) hint.textContent = `This lead is ${l.status} — no follow-ups needed.`;
  else if (pendingTask) hint.textContent = `"${pendingTask.title}" is in your tasks for ${fmtDay(dueDay(pendingTask.deadline))}. Pick another date and Schedule to move it.`;
  else hint.textContent = 'Nothing scheduled. Leave the date empty and press Schedule to use your usual gap.';
}

function renderLeadMeta() {
  const l = editingLead;
  const meta = document.getElementById('lmMeta');
  if (!l) {
    meta.innerHTML = '';
    return;
  }
  const parts = [];
  parts.push(`<div>Added ${escapeHtml(fmtWhen(l.createdAt))}${l.lastContactedAt ? ` · last contacted ${escapeHtml(fmtWhen(l.lastContactedAt))}` : ' · not contacted yet'}</div>`);
  if (l.sourceUrl) parts.push(`<div>Found on <a href="${escapeAttr(l.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.sourceUrl)}</a></div>`);
  if (l.statusHistory && l.statusHistory.length > 1) {
    parts.push(`<div>History: ${l.statusHistory.map((h) => `${escapeHtml(LEAD_STATUS_LABELS[h.status] || h.status)} ${escapeHtml(fmtWhen(h.at).replace(/, \d{4}$/, ''))}`).join(' → ')}</div>`);
  }
  const done = (l.tasks || []).filter((t) => t.status !== 'pending');
  if (done.length) {
    parts.push(`<div>Past follow-ups:</div><ul>${done
      .slice(0, 5)
      .map((t) => `<li>${escapeHtml(t.title)} — ${escapeHtml(t.status)}${t.updatedAt ? `, ${escapeHtml(fmtWhen(t.updatedAt))}` : ''}</li>`)
      .join('')}</ul>`);
  }
  meta.innerHTML = parts.join('');
}

function leadPayload() {
  const v = (id) => document.getElementById(id).value;
  return {
    name: v('lmName').trim(),
    sport: v('lmSport'),
    location: v('lmLocation'),
    contactPerson: v('lmContact'),
    phone: v('lmPhone'),
    email: v('lmEmail'),
    website: v('lmWebsite'),
    socialLinks: linesOf(v('lmSocial')),
    status: v('lmStatus'),
    priority: v('lmPriority'),
    dealValue: v('lmDeal') === '' ? null : Number(v('lmDeal')),
    notes: v('lmNotes'),
  };
}

// Server messages name the field ("That phone number..."), so point at it.
function showLeadError(err) {
  const fieldFor = [
    [/phone/i, 'lmPhone'],
    [/email/i, 'lmEmail'],
    [/website/i, 'lmWebsite'],
    [/name/i, 'lmName'],
    [/deal value/i, 'lmDeal'],
  ].find(([re]) => re.test(err.message));
  if (fieldFor) setFieldError(document.getElementById(fieldFor[1]), err.message);
  else showToast(err.message, 'danger');
}

document.getElementById('lmCancelBtn').addEventListener('click', leadModal.close);

document.getElementById('lmSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const payload = leadPayload();
  if (!payload.name) {
    setFieldError(document.getElementById('lmName'), 'Give the lead a name.');
    return;
  }
  const date = document.getElementById('lmFollowUpDate').value;
  try {
    if (editingLead) {
      await gtsApi('PATCH', `/leads/${editingLead._id}`, payload);
      // A changed date in the follow-up field counts as "schedule it".
      const open = OPEN_LEAD_STATUSES.includes(payload.status);
      if (open && date && date !== dueDay(editingLead.nextFollowUpAt)) {
        await gtsApi('POST', `/leads/${editingLead._id}/follow-up`, { date });
      }
      showToast('Lead saved.');
    } else {
      const body = { ...payload, followUpOn: date || undefined };
      try {
        await gtsApi('POST', '/leads', body);
      } catch (err) {
        if (err.status !== 409) throw err;
        const ok = await confirmDialog('Possible duplicate', `${err.message} Add this one anyway?`, 'Add anyway');
        if (!ok) return;
        await gtsApi('POST', '/leads', { ...body, force: true });
      }
      showToast(date ? `Lead added — contact task set for ${fmtDay(date).toLowerCase()}.` : 'Lead added.');
    }
    leadModal.close();
    refreshGtsViews();
  } catch (err) {
    showLeadError(err);
  }
}));

document.getElementById('lmScheduleBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  if (!editingLead) return;
  const date = document.getElementById('lmFollowUpDate').value;
  try {
    const { task } = await gtsApi('POST', `/leads/${editingLead._id}/follow-up`, date ? { date } : {});
    showToast(`"${task.title}" scheduled for ${fmtDay(dueDay(task.deadline)).toLowerCase()}.`);
    await openLeadModal(editingLead._id);
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}));

document.getElementById('lmLogContactBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  if (!editingLead) return;
  try {
    await gtsApi('PATCH', `/leads/${editingLead._id}`, { logContact: true });
    showToast('Contact logged for today.');
    await openLeadModal(editingLead._id);
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}));

document.getElementById('lmDeleteBtn').addEventListener('click', async () => {
  if (!editingLead) return;
  const ok = await confirmDialog('Delete lead?', `"${editingLead.name}" and its pending follow-up will be deleted. This cannot be undone.`);
  if (!ok) return;
  try {
    await gtsApi('DELETE', `/leads/${editingLead._id}`);
    leadModal.close();
    showToast('Lead deleted.');
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
});

document.getElementById('leadsNewBtn').addEventListener('click', () => openLeadModal(null));

// ---------- lead research: paste -> review -> save ----------

const researchModal = gtsModal('researchModalBackdrop');
let researchResult = null;

function setResearchStep(step) {
  const review = step === 'review';
  document.getElementById('rsFormStep').classList.toggle('hidden', review);
  document.getElementById('rsReviewStep').classList.toggle('hidden', !review);
  document.getElementById('rsBackBtn').classList.toggle('hidden', !review);
  document.getElementById('rsExtractBtn').classList.toggle('hidden', review);
  document.getElementById('rsSaveBtn').classList.toggle('hidden', !review);
}

function openResearchModal() {
  researchResult = null;
  setResearchStep('form');
  researchModal.open();
}

function fitPill(fit) {
  return `<span class="status-pill fit-${escapeAttr(fit)}">${escapeHtml(capitalize(fit))} fit</span>`;
}

function renderResearchReview() {
  const { candidates, dropped, sources } = researchResult;
  const read = sources.filter((s) => s.ok);
  const lines = [
    `<div>Found <strong>${candidates.length}</strong> possible lead${candidates.length === 1 ? '' : 's'} in ${read.length} page${read.length === 1 ? '' : 's'}. Untick any you don't want.</div>`,
  ];
  if (dropped.length) {
    lines.push(`<div class="warn">Left out ${dropped.length} name${dropped.length === 1 ? '' : 's'} the AI suggested that aren't in the text: ${dropped.map((d) => escapeHtml(d.name)).join(', ')}.</div>`);
  }
  sources.filter((s) => !s.ok).forEach((s) => lines.push(`<div class="warn">Couldn't read ${escapeHtml(s.url)}: ${escapeHtml(s.error || 'unknown error')}.</div>`));
  document.getElementById('rsSummary').innerHTML = lines.join('');

  const list = document.getElementById('rsCandidates');
  list.innerHTML = candidates
    .map((c, i) => {
      const contact = [c.phone, c.email, c.website].filter(Boolean).map(escapeHtml).join(' · ');
      const notes = [
        ...(c.duplicateOf ? [`Already in your leads as "${escapeHtml(c.duplicateOf.name)}" — tick to add it anyway.`] : []),
        ...c.warnings.map(escapeHtml),
      ];
      return `
        <div class="rs-candidate${c.duplicateOf ? ' is-duplicate' : ''}">
          <label>
            <input type="checkbox" data-index="${i}" ${c.duplicateOf ? '' : 'checked'} />
            <span class="rs-candidate-body">
              <span class="rs-candidate-name">${escapeHtml(c.name)} ${fitPill(c.fit)}</span>
              <span class="rs-candidate-meta">${escapeHtml([c.sport, c.location, c.contactPerson].filter(Boolean).join(' · ') || '—')}</span>
              ${contact ? `<span class="rs-candidate-meta">${contact}</span>` : ''}
              ${c.fitReason ? `<span class="rs-candidate-meta">${escapeHtml(c.fitReason)}</span>` : ''}
              ${notes.map((n) => `<span class="rs-candidate-note">${n}</span>`).join('')}
            </span>
          </label>
        </div>`;
    })
    .join('');
  if (!candidates.length) {
    list.innerHTML = '<p class="dash-empty">No leads to save from this text. Try a page that lists teams, clubs or academies by name.</p>';
  }
  list.querySelectorAll('input[type="checkbox"]').forEach((cb) => cb.addEventListener('change', updateResearchSaveLabel));
  updateResearchSaveLabel();
}

function selectedCandidates() {
  return [...document.querySelectorAll('#rsCandidates input[type="checkbox"]:checked')].map((cb) => {
    const c = researchResult.candidates[Number(cb.dataset.index)];
    return c.duplicateOf ? { ...c, allowDuplicate: true } : c;
  });
}

function updateResearchSaveLabel() {
  const n = researchResult ? selectedCandidates().length : 0;
  const btn = document.getElementById('rsSaveBtn');
  btn.querySelector('.btn-label').textContent = n ? `Save ${n} lead${n === 1 ? '' : 's'}` : 'Save leads';
  btn.disabled = n === 0;
}

document.getElementById('rsTasksToggle').addEventListener('click', (e) => e.currentTarget.classList.toggle('on'));
document.getElementById('rsBackBtn').addEventListener('click', () => setResearchStep('form'));
document.getElementById('rsCancelBtn').addEventListener('click', researchModal.close);

document.getElementById('rsExtractBtn').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  withBusy(btn, async () => {
    const text = document.getElementById('rsText').value.trim();
    if (!text) {
      setFieldError(document.getElementById('rsText'), 'Paste search results, a page, or a few links first.');
      return;
    }
    const label = btn.querySelector('.btn-label');
    label.textContent = 'Reading…';
    try {
      researchResult = await gtsApi('POST', '/leads/extract', {
        text,
        sourceUrl: document.getElementById('rsSourceUrl').value,
        sport: document.getElementById('rsSport').value,
        location: document.getElementById('rsLocation').value,
      });
      renderResearchReview();
      setResearchStep('review');
    } catch (err) {
      if (/link of the page/i.test(err.message)) setFieldError(document.getElementById('rsSourceUrl'), err.message);
      else showToast(err.message, 'danger');
    } finally {
      label.textContent = 'Find leads';
    }
  });
});

document.getElementById('rsSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const leads = selectedCandidates();
  if (!leads.length) return;
  const createTasks = document.getElementById('rsTasksToggle').classList.contains('on');
  try {
    const { created, skipped } = await gtsApi('POST', '/leads/bulk', { leads, createTasks });
    researchModal.close();
    document.getElementById('rsText').value = '';
    showToast(`Saved ${created.length} lead${created.length === 1 ? '' : 's'}${createTasks && created.length ? ' and added contact tasks to your plan' : ''}.`);
    if (skipped.length) showToast(`Skipped ${skipped.map((s) => `${s.name} (${s.reason})`).join('; ')}.`, 'danger');
    leadStatusFilter = 'open';
    document.querySelectorAll('#leadFilterTabs .filter-tab').forEach((b) => b.classList.toggle('active', b.dataset.status === 'open'));
    if (currentPageName() !== 'leads') showPage('leads');
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}));

document.getElementById('leadsResearchBtn').addEventListener('click', openResearchModal);

// ================================================================
// CONTENT
// ================================================================

let contentStatusFilter = '';
let cachedContent = [];

async function loadContentPage() {
  const container = document.getElementById('contentListContainer');
  try {
    const [items] = await Promise.all([
      gtsApi('GET', `/content${contentStatusFilter ? `?status=${contentStatusFilter}` : ''}`),
      ensureProducts(),
    ]);
    cachedContent = items;
  } catch (err) {
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load content", message: 'Check that the backend is running and up to date.' });
    renderIcons(container);
    return;
  }
  renderContentList();
}

function productName(id) {
  const p = id && gtsProducts.find((x) => x._id === id);
  return p ? p.name : '';
}

function renderContentList() {
  const container = document.getElementById('contentListContainer');
  container.innerHTML = '';
  if (!cachedContent.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'megaphone',
      title: contentStatusFilter ? 'Nothing here yet' : 'No content yet',
      message: contentStatusFilter ? 'Try another filter.' : 'Describe a campaign and let the planner draft the pieces and briefs.',
      actionLabel: contentStatusFilter ? null : 'Plan with AI',
      actionId: 'contentEmptyPlanBtn',
    });
    renderIcons(container);
    const btn = document.getElementById('contentEmptyPlanBtn');
    if (btn) btn.addEventListener('click', openPlanModal);
    return;
  }
  // Dated pieces in date order first, then undated ones, newest first.
  const sorted = [...cachedContent].sort((a, b) => {
    if (a.scheduledFor && b.scheduledFor) return new Date(a.scheduledFor) - new Date(b.scheduledFor);
    if (a.scheduledFor || b.scheduledFor) return a.scheduledFor ? -1 : 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  sorted.forEach((c) => {
    const row = document.createElement('div');
    row.className = 'gts-row';
    row.setAttribute('role', 'button');
    row.tabIndex = 0;
    row.setAttribute('aria-label', `Open content: ${c.title}`);
    const meta = [contentMeta(c), productName(c.productId)].filter(Boolean).join(' · ');
    row.innerHTML = `
      <div class="gts-row-main">
        <div class="gts-row-title"><span>${escapeHtml(c.title)}</span>${c.source === 'ai' ? '<span class="badge">AI plan</span>' : ''}</div>
        <div class="gts-row-meta">${escapeHtml(meta)}</div>
      </div>
      <div class="gts-row-side">
        ${c.scheduledFor ? `<span class="due-label">${escapeHtml(fmtDay(dueDay(c.scheduledFor)))}</span>` : ''}
        ${statusPill(c.status, CONTENT_STATUS_LABELS)}
      </div>
    `;
    row.addEventListener('click', () => openContentModal(c._id));
    container.appendChild(row);
  });
}

document.querySelectorAll('#contentFilterTabs .filter-tab').forEach((btn) =>
  btn.addEventListener('click', () => {
    contentStatusFilter = btn.dataset.status;
    document.querySelectorAll('#contentFilterTabs .filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
    loadContentPage();
  })
);

// ---------- content modal ----------

const contentModal = gtsModal('contentModalBackdrop');
let editingContent = null;
const PERF_FIELDS = { reach: 'cmPerfReach', likes: 'cmPerfLikes', comments: 'cmPerfComments', shares: 'cmPerfShares', saves: 'cmPerfSaves', enquiries: 'cmPerfEnquiries' };

function fillProductSelect(select, currentId) {
  select.innerHTML = '<option value="">No product</option>';
  gtsProducts.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p._id;
    opt.textContent = p.name;
    select.appendChild(opt);
  });
  select.value = currentId || '';
}

function updateContentFieldVisibility() {
  document.getElementById('cmScenesField').classList.toggle('hidden', !VIDEO_FORMATS.includes(document.getElementById('cmFormat').value));
  document.getElementById('cmPublishedFields').classList.toggle('hidden', document.getElementById('cmStatus').value !== 'published');
}
document.getElementById('cmFormat').addEventListener('change', updateContentFieldVisibility);
document.getElementById('cmStatus').addEventListener('change', updateContentFieldVisibility);

async function openContentModal(id) {
  editingContent = null;
  await ensureProducts();
  if (id) {
    try {
      editingContent = await gtsApi('GET', `/content/${id}`);
    } catch (err) {
      showToast(err.message, 'danger');
      return;
    }
  }
  const c = editingContent || {};
  const set = (fieldId, value) => (document.getElementById(fieldId).value = value == null ? '' : value);
  set('cmTitle', c.title);
  set('cmPlatform', c.platform || 'instagram');
  set('cmFormat', c.format || 'post');
  fillProductSelect(document.getElementById('cmProduct'), c.productId);
  set('cmDate', dueDay(c.scheduledFor));
  set('cmStatus', c.status || 'idea');
  set('cmObjective', c.objective);
  set('cmHook', c.hook);
  set('cmConcept', c.concept);
  set('cmScenes', (c.scenes || []).map((s) => (s.time ? `${s.time} | ${s.description}` : s.description)).join('\n'));
  set('cmCaption', c.caption);
  set('cmCta', c.cta);
  set('cmHashtags', (c.hashtags || []).join(' '));
  set('cmAssets', (c.assetsRequired || []).join('\n'));
  set('cmPublishedUrl', c.publishedUrl);
  Object.entries(PERF_FIELDS).forEach(([key, fieldId]) => set(fieldId, c.performance ? c.performance[key] : ''));
  set('cmNotes', c.notes);
  document.getElementById('contentModalTitle').textContent = editingContent ? 'Edit content' : 'New content';
  document.getElementById('cmSaveBtn').textContent = editingContent ? 'Save changes' : 'Create';
  document.getElementById('cmDeleteBtn').classList.toggle('hidden', !editingContent);
  document.getElementById('cmActions').classList.toggle('hidden', !editingContent);
  const meta = document.getElementById('cmMeta');
  const tasks = (c.tasks || []).map((t) => `<li>${escapeHtml(t.title)} — ${escapeHtml(t.status)}${t.deadline ? `, due ${escapeHtml(fmtDay(dueDay(t.deadline)))}` : ''}</li>`);
  meta.innerHTML = editingContent
    ? `<div>${c.source === 'ai' ? 'Drafted by the AI planner — check facts before publishing.' : 'Added by you.'}</div>${tasks.length ? `<div>Production tasks:</div><ul>${tasks.join('')}</ul>` : ''}`
    : '';
  updateContentFieldVisibility();
  contentModal.open();
}

function contentPayload() {
  const v = (id) => document.getElementById(id).value;
  const performance = {};
  Object.entries(PERF_FIELDS).forEach(([key, fieldId]) => (performance[key] = v(fieldId) === '' ? null : Number(v(fieldId))));
  return {
    title: v('cmTitle').trim(),
    platform: v('cmPlatform'),
    format: v('cmFormat'),
    productId: v('cmProduct') || null,
    scheduledFor: v('cmDate') || null,
    status: v('cmStatus'),
    objective: v('cmObjective'),
    hook: v('cmHook'),
    concept: v('cmConcept'),
    // "0-2s | Product reveal" -> { time, description }
    scenes: linesOf(v('cmScenes')).map((line) => {
      const bar = line.indexOf('|');
      return bar >= 0 ? { time: line.slice(0, bar).trim(), description: line.slice(bar + 1).trim() } : { time: '', description: line };
    }),
    caption: v('cmCaption'),
    cta: v('cmCta'),
    hashtags: v('cmHashtags').split(/[\s,]+/).filter(Boolean),
    assetsRequired: linesOf(v('cmAssets')),
    publishedUrl: v('cmPublishedUrl'),
    performance,
    notes: v('cmNotes'),
  };
}

// Saves the form first, so an AI action never throws away unsaved edits.
async function saveContentForm() {
  const payload = contentPayload();
  if (!payload.title) {
    setFieldError(document.getElementById('cmTitle'), 'Give the content a title.');
    return null;
  }
  return editingContent ? gtsApi('PATCH', `/content/${editingContent._id}`, payload) : gtsApi('POST', '/content', payload);
}

document.getElementById('cmCancelBtn').addEventListener('click', contentModal.close);

document.getElementById('cmSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  try {
    const saved = await saveContentForm();
    if (!saved) return;
    contentModal.close();
    showToast(editingContent ? 'Content saved.' : 'Content added.');
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}));

document.getElementById('cmBriefBtn').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  withBusy(btn, async () => {
    if (!editingContent) return;
    const filled = ['cmHook', 'cmConcept', 'cmCaption'].some((id) => document.getElementById(id).value.trim());
    if (filled && !(await confirmDialog('Rewrite the brief?', 'The hook, concept, shot list, caption, hashtags and assets will be replaced with a new AI draft.', 'Rewrite'))) return;
    const label = btn.querySelector('.btn-label');
    label.textContent = 'Writing…';
    try {
      if (!(await saveContentForm())) return;
      await gtsApi('POST', `/content/${editingContent._id}/brief`);
      await openContentModal(editingContent._id);
      showToast('Brief written — review it before you make the post.');
      refreshGtsViews();
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      label.textContent = 'Write brief with AI';
    }
  });
});

document.getElementById('cmTaskBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  if (!editingContent) return;
  try {
    if (!(await saveContentForm())) return;
    const { task, created } = await gtsApi('POST', `/content/${editingContent._id}/task`);
    showToast(created ? `"${task.title}" added to your plan.` : `"${task.title}" is already in your tasks.`);
    await openContentModal(editingContent._id);
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}));

document.getElementById('cmDeleteBtn').addEventListener('click', async () => {
  if (!editingContent) return;
  const ok = await confirmDialog('Delete content?', `"${editingContent.title}" and its pending production task will be deleted.`);
  if (!ok) return;
  try {
    await gtsApi('DELETE', `/content/${editingContent._id}`);
    contentModal.close();
    showToast('Content deleted.');
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
});

document.getElementById('contentNewBtn').addEventListener('click', () => openContentModal(null));

// ---------- AI content plan ----------

const planModal = gtsModal('planModalBackdrop');

async function openPlanModal() {
  await ensureProducts();
  const list = document.getElementById('pmProducts');
  list.innerHTML = gtsProducts.length
    ? gtsProducts.map((p) => `<label><input type="checkbox" value="${escapeAttr(p._id)}" /> ${escapeHtml(p.name)}${p.sport ? ` <span class="field-hint">· ${escapeHtml(p.sport)}</span>` : ''}</label>`).join('')
    : '<span class="field-hint">No products yet — the plan will be about GTS in general. Add products on the Products page to feature them.</span>';
  document.getElementById('pmStart').value = localDateString();
  planModal.open();
}

document.getElementById('pmCancelBtn').addEventListener('click', planModal.close);
document.getElementById('pmGenerateBtn').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  withBusy(btn, async () => {
    const brief = document.getElementById('pmBrief').value.trim();
    if (!brief) {
      setFieldError(document.getElementById('pmBrief'), 'Describe the campaign or goal first.');
      return;
    }
    const label = btn.querySelector('.btn-label');
    label.textContent = 'Planning…';
    try {
      const items = await gtsApi('POST', '/content/plan', {
        brief,
        productIds: [...document.querySelectorAll('#pmProducts input:checked')].map((cb) => cb.value),
        count: Number(document.getElementById('pmCount').value),
        platform: document.getElementById('pmPlatform').value,
        startDate: document.getElementById('pmStart').value || null,
      });
      planModal.close();
      document.getElementById('pmBrief').value = '';
      showToast(`Planned ${items.length} piece${items.length === 1 ? '' : 's'} — open each to review the brief, then create its task.`);
      contentStatusFilter = '';
      document.querySelectorAll('#contentFilterTabs .filter-tab').forEach((b) => b.classList.toggle('active', b.dataset.status === ''));
      if (currentPageName() !== 'content') showPage('content');
      else loadContentPage();
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      label.textContent = 'Generate plan';
    }
  });
});

document.getElementById('contentPlanBtn').addEventListener('click', openPlanModal);

// ================================================================
// PRODUCTS
// ================================================================

async function loadProductsPage() {
  const container = document.getElementById('productGridContainer');
  try {
    gtsProducts = await gtsApi('GET', '/products');
  } catch (err) {
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load products", message: 'Check that the backend is running and up to date.' });
    renderIcons(container);
    return;
  }
  renderProductGrid();
}

function renderProductGrid() {
  const container = document.getElementById('productGridContainer');
  container.innerHTML = '';
  if (!gtsProducts.length) {
    container.innerHTML = emptyStateHtml({
      icon: 'tag',
      title: 'No products yet',
      message: 'Add your real products and photos — content plans and SEO drafts are built from them.',
      actionLabel: 'New product',
      actionId: 'productsEmptyNewBtn',
    });
    renderIcons(container);
    document.getElementById('productsEmptyNewBtn').addEventListener('click', () => openProductModal(null));
    return;
  }
  gtsProducts.forEach((p) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'product-card';
    card.setAttribute('aria-label', `Open product: ${p.name}`);
    const image = p.images[0];
    const score = p.seoCompleteness ? p.seoCompleteness.score : 0;
    const meta = [p.sport, p.category, p.price != null ? gtsMoney(p.price) : ''].filter(Boolean).join(' · ');
    card.innerHTML = `
      <div class="product-thumb">${image ? `<img src="${escapeAttr(productImageSrc(p, image))}" alt="${escapeAttr(image.alt || p.name)}" loading="lazy" />` : '<span data-icon="tag"></span>'}</div>
      <div class="product-card-body">
        <div class="product-card-top">
          <span class="product-card-name">${escapeHtml(p.name)}</span>
          ${statusPill(p.status, { draft: 'Draft', active: 'Active' })}
        </div>
        <div class="product-card-meta">${escapeHtml(meta || 'No details yet')}</div>
        <div class="product-card-seo"><span class="meter" aria-hidden="true"><span class="meter-fill" style="width:${score}%"></span></span><span>SEO ${score}%</span></div>
      </div>
    `;
    card.addEventListener('click', () => openProductModal(p._id));
    container.appendChild(card);
  });
  renderIcons(container);
}

// ---------- product modal ----------

const productModal = gtsModal('productModalBackdrop');
let editingProduct = null;

// "Q: ...\nA: ..." pairs; lines after a Q/A continue it.
function parseFaq(text) {
  const faq = [];
  let current = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const q = /^q[:.)]\s*(.*)$/i.exec(line);
    const a = /^a[:.)]\s*(.*)$/i.exec(line);
    if (q) {
      current = { question: q[1], answer: '' };
      faq.push(current);
    } else if (a && current) current.answer = a[1];
    else if (current) {
      if (current.answer) current.answer += ` ${line}`;
      else current.question += ` ${line}`;
    }
  }
  return faq.filter((f) => f.question && f.answer);
}
function formatFaq(faq) {
  return (faq || []).map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');
}

function updateCharCount(inputId, countId, max) {
  const len = document.getElementById(inputId).value.length;
  const el = document.getElementById(countId);
  el.textContent = `${len}/${max}`;
  el.classList.toggle('over', len > max);
}
document.getElementById('prSeoTitle').addEventListener('input', () => updateCharCount('prSeoTitle', 'prSeoTitleCount', 60));
document.getElementById('prSeoMeta').addEventListener('input', () => updateCharCount('prSeoMeta', 'prSeoMetaCount', 160));

function fillProductForm(p) {
  const set = (id, value) => (document.getElementById(id).value = value == null ? '' : value);
  set('prName', p.name);
  set('prSport', p.sport);
  set('prCategory', p.category);
  set('prPrice', p.price);
  set('prStatus', p.status || 'draft');
  set('prSizes', (p.sizes || []).join(', '));
  set('prColors', (p.colors || []).join(', '));
  set('prDescription', p.description);
  const seo = p.seo || {};
  set('prSeoTitle', seo.title);
  set('prSeoMeta', seo.metaDescription);
  set('prSeoSlug', seo.slug);
  set('prSeoStatus', seo.status || 'none');
  set('prSeoKeywords', (seo.keywords || []).join(', '));
  set('prSeoFaq', formatFaq(seo.faq));
  set('prSeoDesc', seo.productDescription);
  set('prSeoSocial', seo.socialCaption);
  updateCharCount('prSeoTitle', 'prSeoTitleCount', 60);
  updateCharCount('prSeoMeta', 'prSeoMetaCount', 160);
}

function renderProductExtras() {
  const p = editingProduct;
  const exists = Boolean(p);
  document.getElementById('prSaveFirstHint').classList.toggle('hidden', exists);
  document.getElementById('prPhotosSection').classList.toggle('hidden', !exists);
  document.getElementById('prSeoSection').classList.toggle('hidden', !exists);
  document.getElementById('prDeleteBtn').classList.toggle('hidden', !exists);
  document.getElementById('productModalTitle').textContent = exists ? p.name : 'New product';
  document.getElementById('prSaveBtn').textContent = exists ? 'Save changes' : 'Create product';
  document.getElementById('prPriceLabel').textContent = `Price (${gtsCurrency})`;
  if (!exists) return;

  const { score, missing } = p.seoCompleteness;
  document.getElementById('prSeoScore').textContent = `${score}% complete`;
  document.getElementById('prSeoMissing').textContent = missing.length ? `Missing: ${missing.join(', ')}.` : 'Everything the checklist looks for is there.';
  document.getElementById('prSeoTaskBtn').classList.toggle('hidden', score === 100);

  const grid = document.getElementById('prPhotos');
  grid.innerHTML = p.images
    .map(
      (img, i) => `
      <div class="photo-item">
        <img src="${escapeAttr(productImageSrc(p, img))}" alt="${escapeAttr(img.alt || `${p.name} photo ${i + 1}`)}" loading="lazy" />
        <div class="photo-item-row">
          <input type="text" class="inline-input" data-image="${escapeAttr(img._id)}" value="${escapeAttr(img.alt || '')}" placeholder="Alt text" aria-label="Alt text for photo ${i + 1}" maxlength="125" />
          <button type="button" class="icon-btn" data-remove="${escapeAttr(img._id)}" data-icon="trash" aria-label="Remove photo ${i + 1}" style="width:30px;height:30px;"></button>
        </div>
      </div>`
    )
    .join('');
  renderIcons(grid);
  grid.querySelectorAll('input[data-image]').forEach((input) =>
    input.addEventListener('change', async () => {
      try {
        editingProduct = await gtsApi('PATCH', `/products/${p._id}/images/${input.dataset.image}`, { alt: input.value });
        renderProductExtras();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    })
  );
  grid.querySelectorAll('[data-remove]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      if (!(await confirmDialog('Remove photo?', 'The photo will be removed from this product.', 'Remove'))) return;
      try {
        editingProduct = await gtsApi('DELETE', `/products/${p._id}/images/${btn.dataset.remove}`);
        renderProductExtras();
        loadProductsPage();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    })
  );
}

async function openProductModal(id) {
  editingProduct = null;
  if (id) {
    try {
      editingProduct = await gtsApi('GET', `/products/${id}`);
    } catch (err) {
      showToast(err.message, 'danger');
      return;
    }
  }
  fillProductForm(editingProduct || {});
  renderProductExtras();
  productModal.open();
}

function productPayload() {
  const v = (id) => document.getElementById(id).value;
  return {
    name: v('prName').trim(),
    sport: v('prSport'),
    category: v('prCategory'),
    price: v('prPrice') === '' ? null : Number(v('prPrice')),
    status: v('prStatus'),
    sizes: v('prSizes'),
    colors: v('prColors'),
    description: v('prDescription'),
    ...(editingProduct
      ? {
          seo: {
            title: v('prSeoTitle'),
            metaDescription: v('prSeoMeta'),
            slug: v('prSeoSlug'),
            status: v('prSeoStatus'),
            keywords: v('prSeoKeywords'),
            faq: parseFaq(v('prSeoFaq')),
            productDescription: v('prSeoDesc'),
            socialCaption: v('prSeoSocial'),
          },
        }
      : {}),
  };
}

async function saveProductForm() {
  const payload = productPayload();
  if (!payload.name) {
    setFieldError(document.getElementById('prName'), 'Give the product a name.');
    return null;
  }
  return editingProduct ? gtsApi('PATCH', `/products/${editingProduct._id}`, payload) : gtsApi('POST', '/products', payload);
}

document.getElementById('prCancelBtn').addEventListener('click', productModal.close);

document.getElementById('prSaveBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const isNew = !editingProduct;
  try {
    const saved = await saveProductForm();
    if (!saved) return;
    gtsProducts = [];
    if (isNew) {
      // Stay open: photos and SEO need the product to exist first.
      editingProduct = saved;
      fillProductForm(saved);
      renderProductExtras();
      showToast('Product created — now add its photos and SEO.');
    } else {
      productModal.close();
      showToast('Product saved.');
    }
    refreshGtsViews();
  } catch (err) {
    if (/price/i.test(err.message)) setFieldError(document.getElementById('prPrice'), err.message);
    else showToast(err.message, 'danger');
  }
}));

document.getElementById('prUpload').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file || !editingProduct) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('That photo is over 5 MB — export a smaller JPEG and try again.', 'danger');
    return;
  }
  const form = new FormData();
  form.append('image', file);
  try {
    editingProduct = await gtsApi('POST', `/products/${editingProduct._id}/images`, form);
    renderProductExtras();
    showToast('Photo added.');
    loadProductsPage();
  } catch (err) {
    showToast(err.message, 'danger');
  }
});

document.getElementById('prPhotoUrlBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const input = document.getElementById('prPhotoUrl');
  if (!input.value.trim() || !editingProduct) return;
  try {
    editingProduct = await gtsApi('POST', `/products/${editingProduct._id}/images`, { url: input.value.trim() });
    input.value = '';
    renderProductExtras();
    loadProductsPage();
  } catch (err) {
    setFieldError(input, err.message);
  }
}));

document.getElementById('prSeoBtn').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  withBusy(btn, async () => {
    if (!editingProduct) return;
    const filled = ['prSeoTitle', 'prSeoMeta', 'prSeoDesc'].some((id) => document.getElementById(id).value.trim());
    if (filled && !(await confirmDialog('Replace the SEO fields?', 'The SEO title, meta description, slug, keywords, FAQ and copy will be replaced with a new AI draft. Alt text you wrote yourself is kept.', 'Replace'))) return;
    const label = btn.querySelector('.btn-label');
    label.textContent = 'Writing…';
    try {
      if (!(await saveProductForm())) return;
      const result = await gtsApi('POST', `/products/${editingProduct._id}/seo`);
      editingProduct = result;
      fillProductForm(result);
      renderProductExtras();
      showToast(`SEO draft written${result.photosDescribed ? ` using ${result.photosDescribed} photo${result.photosDescribed === 1 ? '' : 's'}` : ''} — review it, then set it to Approved.`);
      refreshGtsViews();
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      label.textContent = 'Write SEO draft with AI';
    }
  });
});

document.getElementById('prSeoTaskBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  if (!editingProduct) return;
  try {
    if (!(await saveProductForm())) return;
    const { task, created } = await gtsApi('POST', `/products/${editingProduct._id}/task`);
    showToast(created ? `"${task.title}" added to your plan.` : `"${task.title}" is already in your tasks.`);
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}));

document.getElementById('prDeleteBtn').addEventListener('click', async () => {
  if (!editingProduct) return;
  const ok = await confirmDialog('Delete product?', `"${editingProduct.name}", its photos and its pending SEO task will be deleted. Content that featured it is kept.`);
  if (!ok) return;
  try {
    await gtsApi('DELETE', `/products/${editingProduct._id}`);
    productModal.close();
    gtsProducts = [];
    showToast('Product deleted.');
    refreshGtsViews();
  } catch (err) {
    showToast(err.message, 'danger');
  }
});

document.getElementById('productsNewBtn').addEventListener('click', () => openProductModal(null));
