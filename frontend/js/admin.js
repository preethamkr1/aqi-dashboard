'use strict';
// ════════════════════════════════════════════
//  UPICS Admin Dashboard — admin.js
// ════════════════════════════════════════════

let currentAdmin   = null;
let trendChart     = null;
let adminSrcChart  = null;
let currentUserPage = 1;
let reportData     = [];
let activeTab      = 'stats';

document.addEventListener('DOMContentLoaded', async () => {
  currentAdmin = requireAuth(true);
  if (!currentAdmin) return;

  document.getElementById('navAdmin').textContent  = '🛡️ ' + currentAdmin.name;
  document.getElementById('adminWelcome').textContent =
    `Welcome, ${currentAdmin.name}. Last login: ${new Date().toLocaleString('en-IN')}`;

  await loadStats();
  setInterval(loadStats, 30000);
});

function logout() { clearAuth(); window.location.href = '/login.html'; }

// ── Tab Navigation ───────────────────────────
function showTab(name) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.admin-nav a').forEach(a => a.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  const link = document.querySelector(`.admin-nav a[onclick*="${name}"]`);
  if (link) link.classList.add('active');
  activeTab = name;

  if (name === 'regions')  loadRegions();
  if (name === 'charts')   loadCharts();
  if (name === 'sensors')  loadSensors();
  if (name === 'alerts')   loadActiveAlerts();
  if (name === 'users')    loadUsers(1);
  if (name === 'reports')  loadReports();
}

// ── Stats ─────────────────────────────────────
async function loadStats() {
  try {
    const [statsRes, summaryRes] = await Promise.all([api.adminStats(), api.summary()]);

    if (statsRes?.success) {
      const s = statsRes.stats;
      document.getElementById('statUsers').textContent   = s.totalUsers;
      document.getElementById('statSensors').textContent = `${s.onlineSensors}/${s.totalSensors}`;
      document.getElementById('statAlerts').textContent  = s.activeAlerts;
      document.getElementById('statCities').textContent  = s.citiesMonitored;
      document.getElementById('lastRefresh').textContent = 'Updated ' + timeAgo(new Date());
    }

    if (summaryRes?.success) {
      const zones = summaryRes.data;
      const grid  = document.getElementById('quickZoneAQI');
      grid.innerHTML = zones.map(z => `
        <div class="glass-card" style="padding:12px;text-align:center;border-left:3px solid ${aqiColor(z.aqi)}">
          <div style="font-size:11px;color:var(--text-muted);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${z.location.name}</div>
          <div style="font-family:'Playfair Display',serif;font-size:1.6rem;font-weight:700;color:${aqiColor(z.aqi)}">${z.aqi}</div>
          <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${z.aqiCategory.split(' ')[0]}</div>
        </div>`).join('');
    }
  } catch(e) { console.error('loadStats:', e); }
}

// ── Regions Table ─────────────────────────────
async function loadRegions() {
  try {
    const res = await api.summary();
    if (!res?.success) return;
    const tbody = document.getElementById('regionTableBody');
    tbody.innerHTML = res.data.map(r => `
      <tr>
        <td style="font-weight:600;color:var(--text-bright);">${r.location.name}</td>
        <td style="font-weight:700;color:${aqiColor(r.aqi)};font-size:16px;">${r.aqi}</td>
        <td><span class="aqi-badge ${aqiClass(r.aqiCategory)}">${r.aqiCategory.split(' ')[0]}</span></td>
        <td>${r.pm25} µg</td>
        <td>${r.pm10} µg</td>
        <td>${r.no2} ppb</td>
        <td><span style="font-weight:700;color:${r.riskScore >= 7 ? 'var(--rose)' : r.riskScore >= 4 ? 'var(--amber)' : 'var(--aqi-good)'}">${r.riskScore}/10</span></td>
        <td>${r.trafficDensity}</td>
        <td style="font-size:11px;">${timeAgo(r.timestamp)}</td>
      </tr>`).join('');
  } catch(e) { console.error('loadRegions:', e); }
}

// ── Charts ────────────────────────────────────
async function loadCharts() {
  try {
    const [histRes, summaryRes] = await Promise.all([
      api.history('', 6),
      api.summary()
    ]);

    // Trend chart — use summary data across zones
    if (summaryRes?.success) {
      const zones = summaryRes.data;

      // Source attribution aggregation
      const aggSource = { traffic:0, construction:0, industry:0, burning:0, other:0 };
      zones.forEach(z => {
        Object.entries(z.source || {}).forEach(([k,v]) => { if (aggSource[k] !== undefined) aggSource[k] += v; });
      });
      const srcEntries = Object.entries(aggSource);
      const srcTotal   = srcEntries.reduce((s,[,v]) => s+v, 0);

      if (adminSrcChart) adminSrcChart.destroy();
      const srcCtx = document.getElementById('adminSourceChart').getContext('2d');
      const SRC_COLORS = ['#f5a623','#60a5fa','#a78bfa','#ff6b6b','#34d399'];
      const SRC_LABELS = { traffic:'Traffic', construction:'Construction', industry:'Industry', burning:'Burning', other:'Other' };
      adminSrcChart = new Chart(srcCtx, {
        type: 'doughnut',
        data: {
          labels: srcEntries.map(([k]) => SRC_LABELS[k]),
          datasets: [{ data: srcEntries.map(([,v]) => Math.round(v/zones.length)), backgroundColor: SRC_COLORS, borderWidth: 0, hoverOffset: 6 }]
        },
        options: { responsive:true, maintainAspectRatio:false, cutout:'68%',
          plugins: { legend: { position:'bottom', labels: { color:'#a89f8c', font:{size:11}, boxWidth:10, padding:10 } } }
        }
      });

      // Simple trend using zone AQIs as bar chart
      if (trendChart) trendChart.destroy();
      const tCtx = document.getElementById('trendChart').getContext('2d');
      trendChart = new Chart(tCtx, {
        type: 'bar',
        data: {
          labels: zones.map(z => z.location.name.split(' ')[0]),
          datasets: [{
            label: 'Current AQI',
            data: zones.map(z => z.aqi),
            backgroundColor: zones.map(z => aqiColor(z.aqi) + 'aa'),
            borderColor: zones.map(z => aqiColor(z.aqi)),
            borderWidth: 1.5, borderRadius: 6,
          }]
        },
        options: {
          responsive:true, maintainAspectRatio:false,
          plugins: { legend:{display:false}, tooltip: { backgroundColor:'#111827', titleColor:'#e8dcc8', bodyColor:'#a89f8c' } },
          scales: {
            x: { ticks:{color:'#6b6358',font:{size:10}}, grid:{color:'rgba(255,255,255,0.04)'} },
            y: { ticks:{color:'#6b6358',font:{size:10}}, grid:{color:'rgba(255,255,255,0.04)'}, min:0 }
          }
        }
      });
    }
  } catch(e) { console.error('loadCharts:', e); }
}

// ── Sensors ───────────────────────────────────
async function loadSensors() {
  try {
    const res = await api.adminSensors();
    if (!res?.success) return;
    const grid = document.getElementById('sensorGrid');
    grid.innerHTML = res.data.map(s => {
      const statusColor = s.status === 'online' ? 'var(--aqi-good)' : s.status === 'offline' ? 'var(--rose)' : 'var(--amber)';
      const battColor   = s.batteryLevel > 50 ? 'var(--aqi-good)' : s.batteryLevel > 20 ? 'var(--amber)' : 'var(--rose)';
      return `
      <div class="glass-card sensor-card ${s.status}">
        <div class="sensor-name">${s.sensorId}</div>
        <div class="sensor-loc">📍 ${s.location?.name || 'Unknown'}</div>
        ${s.lastReading?.aqi ? `<div class="sensor-aqi" style="color:${aqiColor(s.lastReading.aqi)}">${s.lastReading.aqi} <span style="font-size:12px;font-family:'Inter';font-weight:400;color:var(--text-muted);">AQI</span></div>` : '<div class="sensor-aqi" style="color:var(--text-muted);">N/A</div>'}
        <div class="sensor-status" style="color:${statusColor}"><span class="dot" style="background:${statusColor};"></span>${s.status.toUpperCase()}</div>
        <div style="margin-top:6px;">
          <div style="font-size:10px;color:var(--text-muted);margin-bottom:3px;">Battery ${s.batteryLevel}%</div>
          <div style="height:4px;background:rgba(255,255,255,0.08);border-radius:2px;overflow:hidden;">
            <div style="height:100%;width:${s.batteryLevel}%;background:${battColor};border-radius:2px;transition:width 0.8s;"></div>
          </div>
        </div>
        <div style="margin-top:8px;display:flex;gap:6px;">
          <button class="btn btn-ghost btn-sm" style="font-size:10px;padding:4px 8px;" onclick="setSensorStatus('${s._id}','${s.status === 'online' ? 'maintenance' : 'online'}')">
            ${s.status === 'online' ? '🔧 Maintenance' : '✅ Online'}
          </button>
          ${s.status !== 'offline' ? '' : ''}
        </div>
      </div>`;
    }).join('');
  } catch(e) { console.error('loadSensors:', e); }
}

async function setSensorStatus(id, status) {
  const res = await api.updateSensor(id, { status });
  if (res?.success) loadSensors();
}

// ── Alerts (Admin) ────────────────────────────
async function loadActiveAlerts() {
  try {
    const res = await api.alerts();
    if (!res?.success) return;
    const el = document.getElementById('adminAlertsList');
    const ICON = { emergency:'🚨', high:'⚠️', medium:'🟡', low:'🔵' };
    el.innerHTML = res.data.length === 0
      ? `<p style="font-size:13px;color:var(--text-muted);">No active alerts.</p>`
      : res.data.map(a => `
        <div style="background:rgba(255,255,255,0.04);border:1px solid var(--border);border-radius:var(--r-md);padding:var(--gap-md);">
          <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;">
            <div>
              <div style="font-weight:600;font-size:13px;color:var(--text-bright);">${ICON[a.severity]||'⚠️'} ${a.title}</div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">${a.message}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${a.location?.name || ''} · ${timeAgo(a.sentAt)} · ${a.type.toUpperCase()}</div>
            </div>
            <button class="btn btn-ghost btn-sm" style="font-size:11px;white-space:nowrap;" onclick="resolveAlert('${a._id}')">✓ Resolve</button>
          </div>
        </div>`).join('');
  } catch(e) {}
}

async function resolveAlert(id) {
  await api.resolveAlert(id);
  loadActiveAlerts();
}

// Alert form submission
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const form = document.getElementById('alertForm');
    if (form) form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('sendAlertBtn');
      const errEl = document.getElementById('alertError');
      const sukEl = document.getElementById('alertSuccess');
      errEl.style.display = 'none'; sukEl.style.display = 'none';
      btn.textContent = 'Sending...'; btn.disabled = true;

      const severity = document.querySelector('input[name="severity"]:checked')?.value || 'medium';
      const res = await api.createAlert({
        severity,
        title:           document.getElementById('alertTitle').value,
        message:         document.getElementById('alertMessage').value,
        locationName:    document.getElementById('alertLocation').value,
        locationCity:    'Delhi',
        aqiValue:        Number(document.getElementById('alertAqi').value) || undefined,
        mainPollutant:   document.getElementById('alertPollutant').value || undefined,
        probableCause:   document.getElementById('alertCause').value || undefined,
        recommendedAction: document.getElementById('alertAction').value || undefined,
        targetAudience:  document.getElementById('alertAudience').value,
      });

      btn.textContent = '🚨 Send Alert Now'; btn.disabled = false;
      if (res?.success) {
        sukEl.textContent = '✅ Alert sent successfully to ' + document.getElementById('alertAudience').value;
        sukEl.style.display = 'block';
        form.reset();
        loadActiveAlerts();
      } else {
        errEl.textContent = res?.message || 'Failed to send alert.';
        errEl.style.display = 'block';
      }
    });
  }, 100);
});

// ── Users ─────────────────────────────────────
async function loadUsers(page = 1) {
  try {
    currentUserPage = page;
    const res = await api.adminUsers(page);
    if (!res?.success) return;
    document.getElementById('userCount').textContent = `${res.total} total users`;
    document.getElementById('pageInfo').textContent  = `Page ${page}`;
    document.getElementById('prevPage').disabled = page <= 1;
    document.getElementById('nextPage').disabled = res.data.length < 20;

    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = res.data.map(u => `
      <tr>
        <td style="font-weight:600;color:var(--text-bright);">${u.name}</td>
        <td>${u.email}</td>
        <td><span class="role-badge role-${u.role}">${u.role}</span></td>
        <td style="color:var(--amber);font-size:12px;font-weight:600;">${u.subscription.toUpperCase()}</td>
        <td>📍 ${u.city || '—'}</td>
        <td style="font-size:11px;">${new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
        <td><span style="color:${u.isActive ? 'var(--aqi-good)' : 'var(--rose)'};">● ${u.isActive ? 'Active' : 'Inactive'}</span></td>
      </tr>`).join('');
  } catch(e) { console.error('loadUsers:', e); }
}

// ── Reports ───────────────────────────────────
async function loadReports() {
  try {
    const res = await api.adminReports();
    if (!res?.success) return;
    reportData = res.data;
    const cont = document.getElementById('reportsContent');

    const header = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--gap-lg);padding:var(--gap-md);background:rgba(245,166,35,0.06);border-radius:var(--r-md);border:1px solid rgba(245,166,35,0.15);">
        <div><div style="font-size:13px;font-weight:600;color:var(--text-bright);">24-Hour Summary Report — Delhi NCR</div><div style="font-size:11px;color:var(--text-muted);margin-top:2px;">Generated: ${new Date(res.generated).toLocaleString('en-IN')} · Period: last 24h</div></div>
        <div style="font-size:1.6rem;font-weight:700;font-family:'Playfair Display',serif;color:var(--amber);">${res.data.length} Zones</div>
      </div>`;

    const tableHtml = `
      <table class="data-table">
        <thead><tr><th>Zone</th><th>Type</th><th>Avg AQI</th><th>Max AQI</th><th>Min AQI</th><th>PM2.5 Avg</th><th>PM10 Avg</th><th>Readings</th></tr></thead>
        <tbody>${res.data.sort((a,b) => b.avgAQI - a.avgAQI).map(r => `
          <tr>
            <td style="font-weight:600;color:var(--text-bright);">${r.location}</td>
            <td style="text-transform:capitalize;font-size:12px;">${r.zone || '—'}</td>
            <td style="font-weight:700;color:${aqiColor(r.avgAQI)};font-size:15px;">${r.avgAQI}</td>
            <td style="color:${aqiColor(r.maxAQI)};font-weight:600;">${r.maxAQI}</td>
            <td style="color:${aqiColor(r.minAQI)};font-weight:600;">${r.minAQI}</td>
            <td>${r.avgPM25} µg/m³</td>
            <td>${r.avgPM10} µg/m³</td>
            <td style="font-size:11px;color:var(--text-muted);">${r.readings}</td>
          </tr>`).join('')}</tbody>
      </table>`;

    cont.innerHTML = header + tableHtml;
  } catch(e) { console.error('loadReports:', e); }
}

function exportReport() {
  const blob = new Blob([JSON.stringify({ generated: new Date(), period: '24h', data: reportData }, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `upics-report-${new Date().toISOString().slice(0,10)}.json`;
  a.click(); URL.revokeObjectURL(url);
}
