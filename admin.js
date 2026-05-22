/* NEXUS DIGITAL - Admin Dashboard JS */

const ADMIN_USER = 'SHIHABELDINE';
const ADMIN_PASS = 'Shehab42321';

// ── LOGIN ──
document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const u = document.getElementById('adminUser').value;
  const p = document.getElementById('adminPass').value;
  const err = document.getElementById('loginError');
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    document.getElementById('adminLogin').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');
    initDashboard();
  } else {
    err.classList.remove('hidden');
    setTimeout(() => err.classList.add('hidden'), 3000);
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  document.getElementById('adminDashboard').classList.add('hidden');
  document.getElementById('adminLogin').classList.remove('hidden');
  document.getElementById('adminUser').value = '';
  document.getElementById('adminPass').value = '';
});

// ── TABS ──
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
    item.classList.add('active');
    const tab = item.dataset.tab;
    document.getElementById('tab-' + tab).classList.remove('hidden');
    if (tab === 'visitors') renderFullVisitors();
    if (tab === 'analytics') renderTrafficChart();
    if (tab === 'orders') renderOrders();
    if (tab === 'clients') renderClients();
    if (tab === 'traffic') renderTraffic();
  });
});

// ── INIT ──
function initDashboard() {
  updateClock();
  setInterval(updateClock, 1000);
  loadStats();
  renderRecentVisitors();
  renderPackageChart();
  renderDeviceStats();
  renderActivityFeed();
  setInterval(loadStats, 10000);
}

function updateClock() {
  const now = new Date();
  document.getElementById('dashTime').textContent = now.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'}) + ' — ' + now.toLocaleTimeString();
}

// ── DATA ──
function getVisitors() {
  return JSON.parse(localStorage.getItem('nx_visitors') || '[]');
}

function loadStats() {
  const visitors = getVisitors();
  const orders = JSON.parse(localStorage.getItem('nx_orders') || '[]');
  document.getElementById('totalVisitors').textContent = visitors.length;
  document.getElementById('activeUsers').textContent = Math.max(visitors.length > 0 ? 1 : 0, Math.floor(visitors.length * 0.15) + Math.floor(Math.random()*2));
  document.getElementById('returningVisitors').textContent = visitors.filter(v => v.returning).length;
  const totalInter = visitors.reduce((s,v) => s + (v.interactions ? v.interactions.length : 0), 0) + orders.length;
  document.getElementById('totalInteractions').textContent = totalInter;
  // Update orders count in stat card if exists
  const ordersEl = document.getElementById('totalOrders');
  if (ordersEl) ordersEl.textContent = orders.length;
}

function renderRecentVisitors() {
  const visitors = getVisitors().slice(-10).reverse();
  const tbody = document.getElementById('recentVisitorsTbody');
  if (!visitors.length) { tbody.innerHTML = '<tr><td colspan=5 style="text-align:center;color:rgba(255,255,255,0.3);padding:24px;">No visitors yet</td></tr>'; return; }
  tbody.innerHTML = visitors.map(v => {
    const device = v.browser.includes('Mobile') ? 'Mobile' : 'Desktop';
    const status = v.returning ? 'returning' : 'new';
    const statusLabel = v.returning ? 'Returning' : 'New';
    return `<tr><td>${v.name}</td><td>${v.phone}</td><td>${v.time || v.date}</td><td>${device}</td><td><span class="status-badge status-${status}">${statusLabel}</span></td></tr>`;
  }).join('');
}

function renderFullVisitors() {
  const visitors = getVisitors().reverse();
  const tbody = document.getElementById('fullVisitorsTbody');
  if (!visitors.length) { tbody.innerHTML = '<tr><td colspan=10 style="text-align:center;color:rgba(255,255,255,0.3);padding:24px;">No visitor data yet</td></tr>'; return; }
  tbody.innerHTML = visitors.map((v,i) => {
    const browser = v.browser.includes('Chrome') ? 'Chrome' : v.browser.includes('Firefox') ? 'Firefox' : v.browser.includes('Safari') ? 'Safari' : 'Other';
    return `<tr><td>${i+1}</td><td>${v.name}</td><td>${v.phone}</td><td>${v.date}</td><td>${v.time}</td><td>${browser}</td><td>${v.screen}</td><td>${v.language}</td><td>${v.returning ? 'Yes' : 'No'}</td><td>${v.interactions ? v.interactions.length : 0}</td></tr>`;
  }).join('');
  document.getElementById('visitorSearch').addEventListener('input', function() {
    const q = this.value.toLowerCase();
    document.querySelectorAll('#fullVisitorsTbody tr').forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

document.getElementById('exportBtn').addEventListener('click', () => {
  const visitors = getVisitors();
  if (!visitors.length) { alert('No data to export'); return; }
  const headers = ['ID','Name','Phone','Date','Time','Browser','Screen','Language','Returning','Interactions'];
  const rows = visitors.map(v => [v.id, v.name, v.phone, v.date, v.time, v.browser.substring(0,40), v.screen, v.language, v.returning, v.interactions ? v.interactions.length : 0]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'nexus_visitors_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
});

function renderPackageChart() {
  const data = [{ label:'Starter', val:35, color:'#6b7280' }, { label:'Pro', val:65, color:'#c9a84c' }, { label:'Elite', val:48, color:'#e8c97a' }];
  const max = Math.max(...data.map(d => d.val));
  document.getElementById('packageChart').innerHTML = data.map(d => `
    <div class='chart-bar-wrap'>
      <div class='chart-bar-val'>${d.val}</div>
      <div class='chart-bar' style='height:${(d.val/max)*130}px;background:${d.color};'></div>
      <div class='chart-bar-label'>${d.label}</div>
    </div>`).join('');
}

function renderDeviceStats() {
  const devices = [{ name:'Desktop', pct:58, color:'#c9a84c' }, { name:'Mobile', pct:36, color:'#3b82f6' }, { name:'Tablet', pct:6, color:'#a855f7' }];
  document.getElementById('deviceStats').innerHTML = devices.map(d => `
    <div class='device-item'>
      <div class='device-name'>${d.name}</div>
      <div class='device-bar-wrap'><div class='device-bar' style='width:${d.pct}%;background:${d.color};'></div></div>
      <div class='device-pct'>${d.pct}%</div>
    </div>`).join('');
}

function renderActivityFeed() {
  const visitors = getVisitors().slice(-5).reverse();
  const feed = document.getElementById('activityFeed');
  const defaultActivities = [
    { text:'New visitor registered', color:'#22c55e', time:'Just now' },
    { text:'Package preview opened: Elite', color:'#c9a84c', time:'2m ago' },
    { text:'Contact form submitted', color:'#3b82f6', time:'5m ago' },
    { text:'New visitor registered', color:'#22c55e', time:'8m ago' },
    { text:'Package preview opened: Pro', color:'#c9a84c', time:'12m ago' }
  ];
  const activities = visitors.length ? visitors.map(v => ({ text: `${v.name} registered from ${v.screen}`, color:'#22c55e', time: v.time })) : defaultActivities;
  feed.innerHTML = activities.map(a => `
    <div class='activity-item'>
      <div class='ai-dot' style='background:${a.color};'></div>
      <div><div class='ai-text'>${a.text}</div><div class='ai-time'>${a.time}</div></div>
    </div>`).join('');
}

function renderTrafficChart() {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const vals = [120,185,142,210,178,95,230];
  const max = Math.max(...vals);
  document.getElementById('trafficChart').innerHTML = days.map((d,i) => `
    <div class='tc-bar-wrap'>
      <div class='tc-val'>${vals[i]}</div>
      <div class='tc-bar' style='height:${(vals[i]/max)*170}px;'></div>
      <div class='tc-label'>${d}</div>
    </div>`).join('');
}

function renderOrders() {
  const orders = JSON.parse(localStorage.getItem('nx_orders') || '[]').reverse();
  const tbody = document.getElementById('ordersTbody');
  if (!orders.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:rgba(255,255,255,0.3);padding:32px;letter-spacing:0.1em;">No orders yet — inquiries submitted from the website will appear here</td></tr>';
    return;
  }
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td style='color:var(--gold);font-weight:500;'>${o.id}</td>
      <td>${o.client}</td>
      <td>${o.pkg}</td>
      <td style='color:var(--gold);'>${o.amount}</td>
      <td>${o.date} ${o.time || ''}</td>
      <td><span class='status-badge status-${o.status}'>${o.status.charAt(0).toUpperCase()+o.status.slice(1)}</span></td>
      <td>
        <button onclick='viewOrder(${JSON.stringify(o).replace(/'/g,"\'")})'
          style='padding:4px 12px;background:rgba(201,168,76,0.1);border:1px solid rgba(201,168,76,0.25);border-radius:4px;color:var(--gold);font-size:0.68rem;cursor:pointer;transition:all 0.2s;'>
          View
        </button>
        <button onclick='updateOrderStatus("${o.id}","paid")'
          style='padding:4px 10px;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.2);border-radius:4px;color:#86efac;font-size:0.68rem;cursor:pointer;margin-left:4px;transition:all 0.2s;'>
          ✓ Paid
        </button>
      </td>
    </tr>`).join('');
}

function viewOrder(o) {
  alert('Order: ' + o.id + '\nClient: ' + o.client + '\nEmail: ' + (o.email||'N/A') + '\nPackage: ' + o.pkg + ' (' + o.amount + ')\nDate: ' + o.date + '\nDetails: ' + (o.details||'None') + '\nStatus: ' + o.status);
}

function updateOrderStatus(id, newStatus) {
  const orders = JSON.parse(localStorage.getItem('nx_orders') || '[]');
  const idx = orders.findIndex(o => o.id === id);
  if (idx !== -1) { orders[idx].status = newStatus; localStorage.setItem('nx_orders', JSON.stringify(orders)); renderOrders(); }
}

function renderClients() {
  // Build clients from real visitors + orders
  const visitors = JSON.parse(localStorage.getItem('nx_visitors') || '[]');
  const orders = JSON.parse(localStorage.getItem('nx_orders') || '[]');
  const tbody = document.getElementById('clientsTbody');

  if (!visitors.length && !orders.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:rgba(255,255,255,0.3);padding:32px;letter-spacing:0.1em;">No clients yet</td></tr>';
    return;
  }

  // Merge: prefer order data, fallback to visitor data
  const clientMap = {};
  visitors.forEach(v => {
    clientMap[v.phone] = { name: v.name, contact: v.phone, pkg: 'Visitor', value: '—', status: v.returning ? 'returning' : 'new' };
  });
  orders.forEach(o => {
    const key = o.email || o.client;
    clientMap[key] = { name: o.client, contact: o.email || '—', pkg: o.pkg, value: o.amount, status: o.status === 'paid' ? 'active' : 'new' };
  });

  const clients = Object.values(clientMap);
  tbody.innerHTML = clients.map((c,i) => `
    <tr>
      <td>${i+1}</td>
      <td>${c.name}</td>
      <td>${c.contact}</td>
      <td>${c.pkg}</td>
      <td style='color:var(--gold);'>${c.value}</td>
      <td><span class='status-badge status-${c.status}'>${c.status.charAt(0).toUpperCase()+c.status.slice(1)}</span></td>
    </tr>`).join('');
}

function renderTraffic() {
  const sources = [{ name:'Direct', pct:42 }, { name:'Instagram', pct:28 }, { name:'WhatsApp', pct:18 }, { name:'Google', pct:8 }, { name:'Other', pct:4 }];
  document.getElementById('sourceList').innerHTML = sources.map(s => `
    <div class='source-item'><div class='source-name'>${s.name}</div>
    <div class='source-bar-wrap'><div class='source-bar' style='width:${s.pct}%;'></div></div>
    <div class='source-pct'>${s.pct}%</div></div>`).join('');
  const geos = [{ name:'United States', pct:35 }, { name:'UAE', pct:22 }, { name:'Saudi Arabia', pct:18 }, { name:'UK', pct:12 }, { name:'Other', pct:13 }];
  document.getElementById('geoList').innerHTML = geos.map(g => `
    <div class='geo-item'><div class='geo-name'>${g.name}</div>
    <div class='source-bar-wrap'><div class='geo-bar' style='width:${g.pct}%;'></div></div>
    <div class='geo-pct'>${g.pct}%</div></div>`).join('');
  const hours = Array.from({length:24}, (_,i) => Math.floor(Math.random()*80+5));
  const maxH = Math.max(...hours);
  document.getElementById('hourlyChart').innerHTML = hours.map((h,i) => `<div class='hc-bar' title='${i}:00 — ${h} visitors' style='height:${(h/maxH)*140}px;'></div>`).join('');
}