// Business (GTS) pages: Leads (with lead research), Content and the business
// profile. Loaded after app.js and built on its helpers (API, escapeHtml,
// showToast, confirmDialog, emptyStateHtml, renderIcons, withBusy,
// setFieldError, refreshAllTaskViews, showPage...). Everything here drafts,
// plans and records -- nothing is sent, posted or published on the user's
// behalf.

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
  const res = await apiFetch(`${API}${path}`, opts);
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

// escapeHtml (app.js) leaves quotes alone, which is fine for text but not
// inside an attribute: AI- or user-written text (alt text, names) could
// close the attribute. Every attribute value here goes through this.
function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function statusPill(status, labels) {
  return `<span class="status-pill status-${escapeAttr(status)}">${escapeHtml(labels[status] || status)}</span>`;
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

// After anything that can create/finish/remove tasks: Today, Tasks and these
// pages can all change at once.
function refreshGtsViews() {
  const page = currentPageName();
  if (page === 'leads') loadLeadsPage();
  if (page === 'content') loadContentPage();
  refreshAllTaskViews();
}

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
  } catch (err) {
    if (/website/i.test(err.message)) setFieldError(document.getElementById('bpWebsite'), err.message);
    else if (/follow-up/i.test(err.message)) setFieldError(document.getElementById('bpFollowUp'), err.message);
    else showToast(err.message, 'danger');
  }
}));
document.getElementById('settingsProfileBtn').addEventListener('click', openProfileModal);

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
    hint.textContent = 'A "Contact" task goes onto Today on that day. Clear the date to skip it.';
    return;
  }
  document.getElementById('lmFollowUpLabel').textContent = 'Next follow-up';
  date.value = dueDay(l.nextFollowUpAt);
  const pendingTask = (l.tasks || []).find((t) => t.status === 'pending');
  if (closed) hint.textContent = `This lead is ${l.status} — no follow-ups needed.`;
  else if (pendingTask) hint.textContent = `"${pendingTask.title}" is in your tasks for ${fmtDay(pendingTask.date).toLowerCase()}. Pick another date and Schedule to move it.`;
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
    showToast(`"${task.title}" scheduled for ${fmtDay(task.date).toLowerCase()}.`);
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
    showToast(`Saved ${created.length} lead${created.length === 1 ? '' : 's'}${createTasks && created.length ? ' and added contact tasks' : ''}.`);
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
    cachedContent = await gtsApi('GET', `/content${contentStatusFilter ? `?status=${contentStatusFilter}` : ''}`);
  } catch (err) {
    container.innerHTML = emptyStateHtml({ icon: 'alert', title: "Couldn't load content", message: 'Check that the backend is running and up to date.' });
    renderIcons(container);
    return;
  }
  renderContentList();
}

function contentMeta(c) {
  return [FORMAT_LABELS[c.format], PLATFORM_LABELS[c.platform]].filter(Boolean).join(' · ');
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
    const meta = contentMeta(c);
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

function updateContentFieldVisibility() {
  document.getElementById('cmScenesField').classList.toggle('hidden', !VIDEO_FORMATS.includes(document.getElementById('cmFormat').value));
  document.getElementById('cmPublishedFields').classList.toggle('hidden', document.getElementById('cmStatus').value !== 'published');
}
document.getElementById('cmFormat').addEventListener('change', updateContentFieldVisibility);
document.getElementById('cmStatus').addEventListener('change', updateContentFieldVisibility);

async function openContentModal(id) {
  editingContent = null;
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
  const tasks = (c.tasks || []).map((t) => `<li>${escapeHtml(t.title)} — ${escapeHtml(t.status)}${t.date ? `, for ${escapeHtml(fmtDay(t.date).toLowerCase())}` : ''}</li>`);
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
    showToast(created ? `"${task.title}" added to your tasks.` : `"${task.title}" is already in your tasks.`);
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

function openPlanModal() {
  document.getElementById('pmStart').value = localDateString();
  planModal.open();
}

document.getElementById('pmCancelBtn').addEventListener('click', planModal.close);
document.getElementById('pmGenerateBtn').addEventListener('click', (e) => {
  const btn = e.currentTarget;
  withBusy(btn, async () => {
    const brief = document.getElementById('pmBrief').value.trim();
    if (!brief) {
      setFieldError(document.getElementById('pmBrief'), 'Describe the campaign first.');
      return;
    }
    const label = btn.querySelector('.btn-label');
    label.textContent = 'Planning…';
    try {
      const items = await gtsApi('POST', '/content/plan', {
        brief,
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
