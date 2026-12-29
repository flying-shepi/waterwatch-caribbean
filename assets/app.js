'use strict';

const STORAGE_KEY = 'waterwatch-caribbean-v1';

const TYPES = {
  leak: 'Leak',
  outage: 'No water / outage',
  'low-pressure': 'Low pressure',
  'burst-main': 'Burst main',
  contamination: 'Possible contamination'
};

const STATUSES = ['reported', 'acknowledged', 'in-progress', 'resolved'];

const STATUS_LABELS = {
  reported: 'Reported',
  acknowledged: 'Acknowledged',
  'in-progress': 'In progress',
  resolved: 'Resolved'
};

const AREA_COORDS = {
  'Port of Spain': { x: 30, y: 28 },
  'San Fernando': { x: 34, y: 72 },
  Arima: { x: 58, y: 30 },
  Chaguanas: { x: 42, y: 48 },
  'Point Fortin': { x: 18, y: 82 },
  'Diego Martin': { x: 20, y: 22 },
  'Sangre Grande': { x: 78, y: 34 },
  'Tobago - Scarborough': { x: 86, y: 12 },
  'Other Caribbean community': { x: 50, y: 88 }
};

function seedReports() {
  const ago = hours => new Date(Date.now() - hours * 3600000).toISOString();
  return [
    { id: 'seed-1', type: 'leak', area: 'Port of Spain', location: 'Frederick Street near Woodford Square', severity: 4, households: 35, description: 'Steady leak bubbling up through the pavement in front of a pharmacy; school children are crossing the road to avoid the water.', name: 'Community member', status: 'acknowledged', confirmations: 6, createdAt: ago(5) },
    { id: 'seed-2', type: 'outage', area: 'San Fernando', location: 'Harris Promenade near San Fernando General Hospital', severity: 5, households: 120, description: 'No water from taps since yesterday evening; clinic staff are carrying buckets from a standpipe across the road.', name: 'Alicia', status: 'in-progress', confirmations: 14, createdAt: ago(20) },
    { id: 'seed-3', type: 'burst-main', area: 'Arima', location: 'Corner of Queen Street and Broadway', severity: 5, households: 80, description: 'Water gushing from a cracked main beside the Arima Market entrance; the road is flooding and vendors cannot open stalls.', name: 'Marcus', status: 'in-progress', confirmations: 11, createdAt: ago(30) },
    { id: 'seed-4', type: 'low-pressure', area: 'Chaguanas', location: 'Main Road near Chaguanas Market', severity: 2, households: 45, description: 'Taps run at a trickle in the morning and stop by midday; residents fill containers before work and market stalls stay closed.', name: 'Reshma', status: 'reported', confirmations: 3, createdAt: ago(48) },
    { id: 'seed-5', type: 'contamination', area: 'Diego Martin', location: 'Diego Martin Valley Road near the primary school', severity: 4, households: 60, description: 'Tap water is cloudy with a faint brown tint; parents report the school is using bottled water for meals.', name: 'Community member', status: 'acknowledged', confirmations: 5, createdAt: ago(70) },
    { id: 'seed-6', type: 'leak', area: 'Sangre Grande', location: 'Ojoe Road near the community health centre', severity: 3, households: 25, description: 'Slow leak at a fire hydrant has left a constant puddle; grass and dirt are washing onto the walkway outside the clinic.', name: 'Kendall', status: 'resolved', confirmations: 9, createdAt: ago(90) },
    { id: 'seed-7', type: 'outage', area: 'Tobago - Scarborough', location: 'Bacolet Street near Scarborough Market', severity: 4, households: 90, description: 'Water off for two days across several blocks; market vendors are closing early and restaurants are buying ice to keep food cool.', name: 'Joanne', status: 'in-progress', confirmations: 12, createdAt: ago(110) },
    { id: 'seed-8', type: 'low-pressure', area: 'Point Fortin', location: 'Guapo Main Road near the sports ground', severity: 1, households: 18, description: 'Pressure drops to a thin stream in the late afternoon; residents say it is worse on weekends and after matches at the ground.', name: 'Devon', status: 'resolved', confirmations: 2, createdAt: ago(135) }
  ];
}

function loadReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every(r => r && typeof r === 'object' && typeof r.id === 'string')) {
        return parsed;
      }
    }
  } catch (e) {}
  const seeded = seedReports();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded)); } catch (e) {}
  return seeded;
}

let reports = loadReports();

function saveReports() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reports)); } catch (e) {}
}

const $ = id => document.getElementById(id);

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function fmtDate(iso) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

// Triage score: severity × households + confirmations × 5
function priorityScore(r) {
  return (Number(r.severity) || 0) * (Number(r.households) || 0) + (Number(r.confirmations) || 0) * 5;
}

function uid() {
  return 'r-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}
function renderStats(){
  const total = reports.length;
  const resolved = reports.filter(r => r.status === 'resolved').length;
  const confirmations = reports.reduce((s, r) => s + (Number(r.confirmations) || 0), 0);
  const sevSum = reports.reduce((s, r) => s + (Number(r.severity) || 0), 0);
  const avgSeverity = total ? (sevSum / total).toFixed(1) : '0.0';
  $('stat-total').textContent = String(total);
  $('stat-open').textContent = String(total - resolved);
  $('stat-resolved').textContent = String(resolved);
  $('stat-confirmations').textContent = String(confirmations);
  $('stat-avg-severity').textContent = avgSeverity;
}

function getFiltered(){
  const q = $('search').value.trim().toLowerCase();
  const type = $('filter-type').value;
  const status = $('filter-status').value;
  const sort = $('sort').value;
  const arr = reports.filter(r => {
    if (type && type !== 'all' && r.type !== type) return false;
    if (status && status !== 'all' && r.status !== status) return false;
    if (!q) return true;
    const hay = [r.location, r.area, r.description, r.name, r.type, STATUS_LABELS[r.status] || r.status]
      .map(v => String(v == null ? '' : v)).join(' ').toLowerCase();
    return hay.includes(q);
  });
  arr.sort((a, b) => {
    if (sort === 'severity') return (Number(b.severity) || 0) - (Number(a.severity) || 0);
    if (sort === 'confirmations') return (Number(b.confirmations) || 0) - (Number(a.confirmations) || 0);
    const bt = new Date(b.createdAt).getTime() || 0;
    const at = new Date(a.createdAt).getTime() || 0;
    return bt - at;
  });
  return arr;
}

function renderList(){
  const list = getFiltered();
  const html = list.map(r => {
    const id = escapeHtml(String(r.id));
    const status = String(r.status == null ? '' : r.status);
    const statusLabel = escapeHtml(STATUS_LABELS[r.status] || status);
    const resolved = status === 'resolved';
    const idx = STATUSES.indexOf(r.status);
    const next = (!resolved && idx >= 0 && idx < STATUSES.length - 1) ? STATUSES[idx + 1] : null;
    const nextLabel = next ? escapeHtml(STATUS_LABELS[next] || String(next)) : '';
    const severity = Number(r.severity) || 0;
    const households = Number(r.households) || 0;
    const confirmations = Number(r.confirmations) || 0;
    const reporter = escapeHtml(r.name || 'Anonymous');
    return `<article class="report-card sev-${severity}" data-id="${id}">
  <div class="report-head">
    <h3>${escapeHtml(r.location || '')} <span class="area">${escapeHtml(r.area || '')}</span></h3>
    <span class="type-tag">${escapeHtml(r.type || '')}</span>
    <span class="pill status-${escapeHtml(status)}">${statusLabel}</span>
  </div>
  <p class="report-desc">${escapeHtml(r.description || '')}</p>
  <div class="report-meta">
    <span>Severity ${severity}/5</span>
    <span>${households} households</span>
    <span>${confirmations} confirmations</span>
    <span>${fmtDate(r.createdAt)}</span>
    <span>Reporter: ${reporter}</span>
    <span class="priority-score">Priority score ${priorityScore(r)}</span>
  </div>
  <div class="report-actions">
    <button type="button" data-action="confirm" data-id="${id}">I see this too</button>
    ${next ? `<button type="button" data-action="advance" data-id="${id}">Mark ${nextLabel}</button>` : ''}
  </div>
</article>`;
  }).join('');
  $('report-list').innerHTML = html;
  $('empty-msg').hidden = list.length > 0;
}
function renderMap(){const board=$('map-board');if(!board)return;board.innerHTML='';reports.forEach(r=>{const c=AREA_COORDS[r.area]||{x:50,y:50};const s=String(r.id).split('').reduce((a,ch)=>a+ch.charCodeAt(0),0);const x=Math.min(97,Math.max(3,c.x+(s%7)-3));const y=Math.min(97,Math.max(3,c.y+((s*5)%7)-3));const b=document.createElement('button');b.type='button';b.className='map-pin pin-'+r.status;b.style.left=x+'%';b.style.top=y+'%';const label=(TYPES[r.type]||r.type)+' — '+r.location+' — '+(STATUS_LABELS[r.status]||r.status);b.title=label;b.setAttribute('aria-label',label);const sp=document.createElement('span');sp.textContent=r.severity;b.appendChild(sp);b.addEventListener('click',()=>{const inp=$('search');if(inp)inp.value=r.location;renderList();const rep=$('reports');if(rep&&rep.scrollIntoView)rep.scrollIntoView({behavior:'smooth',block:'start'});});board.appendChild(b);});}

$('report-list').addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const card = btn.closest('[data-id]');
  const id = card ? card.dataset.id : btn.dataset.id;
  if (!id) return;
  const r = reports.find(x => x.id === id);
  if (!r) return;
  const act = btn.dataset.action;
  if (act === 'confirm') {
    r.confirmations = (Number(r.confirmations) || 0) + 1;
  } else if (act === 'advance') {
    const idx = STATUSES.indexOf(r.status);
    if (idx < 0 || idx >= STATUSES.length - 1) return;
    r.status = STATUSES[idx + 1];
  } else {
    return;
  }
  saveReports();
  renderAll();
  if (window.__wwRemoteClient && !String(id).startsWith('seed-')) {
    const patch = act === 'confirm' ? { confirmations: r.confirmations } : { status: r.status };
    window.__wwRemoteClient.updateReport(id, patch).catch(() => {});
  }
});

function renderAll(){renderStats();renderList();renderMap();}
const sevField = $('f-severity'), sevOutEl = $('severity-out');
function syncSeverity(){ if (sevField && sevOutEl) sevOutEl.textContent = sevField.value + ' / 5'; }
if (sevField) sevField.addEventListener('input', syncSeverity);
syncSeverity();

$('report-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('form-msg');
  const loc = $('f-location').value.trim();
  const desc = $('f-description').value.trim();
  if (!loc || !desc) {
    if (msg) {
      msg.className = 'form-msg err';
      msg.textContent = !loc && !desc
        ? 'Please add a location and a description.'
        : (!loc ? 'Please add a location.' : 'Please add a description.');
    }
    return;
  }
  const nameEl = $('f-name');
  const report = {
    id: uid(),
    type: $('f-type').value,
    area: $('f-area').value,
    location: loc,
    severity: Number(sevField.value) || 3,
    households: Math.max(1, Number($('f-households').value) || 1),
    description: desc,
    name: (nameEl && nameEl.value.trim()) || 'Community member',
    status: 'reported',
    confirmations: 0,
    createdAt: new Date().toISOString()
  };
  if (window.__wwRemoteClient) {
    try {
      const created = await window.__wwRemoteClient.createReport(report);
      reports.unshift(created);
      if (msg) {
        msg.className = 'form-msg ok';
        msg.textContent = 'Report saved to the shared backend.';
      }
    } catch (err) {
      reports.unshift(report);
      if (msg) {
        msg.className = 'form-msg err';
        msg.textContent = 'Shared backend unreachable - report saved in this browser only.';
      }
    }
  } else {
    reports.unshift(report);
    if (msg) {
      msg.className = 'form-msg ok';
      msg.textContent = 'Report saved in this browser demo.';
    }
  }
  saveReports();
  $('report-form').reset();
  sevField.value = 3;
  syncSeverity();
  const searchEl = $('search') || $('f-search');
  if (searchEl) searchEl.value = '';
  const statusFilterEl = $('filter-status') || $('status-filter') || $('f-status');
  if (statusFilterEl) statusFilterEl.value = 'all';
  renderAll();
  const list = $('report-list');
  if (list) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

['search', 'filter-type', 'filter-status', 'sort'].forEach(id => {
  const el = $(id);
  if (!el) return;
  el.addEventListener(id === 'search' ? 'input' : 'change', renderList);
});

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$('export-json').addEventListener('click', () => {
  download('waterwatch-reports.json', JSON.stringify(reports, null, 2), 'application/json');
});

function csvEscape(v) {
  const s = v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

$('export-csv').addEventListener('click', () => {
  const cols = ['id', 'type', 'area', 'location', 'severity', 'households', 'status', 'confirmations', 'createdAt', 'description'];
  const rows = [cols.join(',')];
  reports.forEach(r => rows.push(cols.map(c => csvEscape(r[c])).join(',')));
  download('waterwatch-reports.csv', rows.join('\r\n'), 'text/csv;charset=utf-8');
});

$('reset-demo').addEventListener('click', () => {
  if (!confirm('Reset to the demo reports? This replaces reports saved in this browser.')) return;
  reports = seedReports();
  saveReports();
  renderAll();
});

async function initBackend() {
  const note = $('data-mode-note');
  try {
    if (!window.WaterWatchData) return;
    const outputs = await window.WaterWatchData.loadOutputs(window.fetch.bind(window));
    if (!outputs) return;
    const client = window.WaterWatchData.createClient({
      url: outputs.url,
      apiKey: outputs.apiKey,
      fetchImpl: window.fetch.bind(window)
    });
    const remote = await client.listReports(100);
    window.__wwRemoteClient = client;
    if (Array.isArray(remote) && remote.length) {
      reports = remote;
      saveReports();
    }
    if (note) {
      note.textContent = remote && remote.length
        ? 'Shared backend connected: reports are loaded from AWS AppSync + DynamoDB and visible to everyone.'
        : 'Shared backend connected (AWS AppSync + DynamoDB). Showing demo seed reports until the first shared report is posted.';
    }
    renderAll();
  } catch (e) {
    if (note) note.textContent = 'Demo data is stored only in your browser (localStorage) and is not sent anywhere.';
  }
}
initBackend();
renderAll();
