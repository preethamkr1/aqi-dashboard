/**
 * UPICS API Wrapper — shared across all frontend pages
 */
const API_BASE = '/api';

function getToken() { return localStorage.getItem('upics_token'); }
function getUser()  { return JSON.parse(localStorage.getItem('upics_user') || 'null'); }
function setAuth(token, user) {
  localStorage.setItem('upics_token', token);
  localStorage.setItem('upics_user', JSON.stringify(user));
}
function clearAuth() {
  localStorage.removeItem('upics_token');
  localStorage.removeItem('upics_user');
}

async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401) { clearAuth(); window.location.href = '/login.html'; return; }
  return res.json();
}

const api = {
  // Auth
  register: (data)   => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login:    (data)   => apiRequest('/auth/login',    { method: 'POST', body: JSON.stringify(data) }),
  me:       ()       => apiRequest('/auth/me'),

  // Pollution
  latestPollution: ()          => apiRequest('/pollution/latest'),
  mapData:         ()          => apiRequest('/pollution/map'),
  history:         (loc, hrs)  => apiRequest(`/pollution/history?location=${encodeURIComponent(loc)}&hours=${hrs}`),
  predict:         (loc)       => apiRequest(`/pollution/predict${loc ? '?location=' + encodeURIComponent(loc) : ''}`),
  summary:         ()          => apiRequest('/pollution/summary'),

  // Alerts
  alerts:        (city)  => apiRequest(`/alerts${city ? '?city=' + encodeURIComponent(city) : ''}`),
  createAlert:   (data)  => apiRequest('/alerts', { method: 'POST', body: JSON.stringify(data) }),
  resolveAlert:  (id)    => apiRequest(`/alerts/${id}/resolve`, { method: 'PUT' }),
  deleteAlert:   (id)    => apiRequest(`/alerts/${id}`, { method: 'DELETE' }),

  // Admin
  adminStats:    ()          => apiRequest('/admin/stats'),
  adminUsers:    (page)      => apiRequest(`/admin/users?page=${page || 1}`),
  updateUser:    (id, data)  => apiRequest(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminSensors:  ()          => apiRequest('/admin/sensors'),
  updateSensor:  (id, data)  => apiRequest(`/admin/sensors/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminReports:  ()          => apiRequest('/admin/reports'),
};

// AQI color helper
function aqiColor(aqi) {
  if (aqi <= 50)  return '#00e400';
  if (aqi <= 100) return '#d4d400';
  if (aqi <= 150) return '#ff7e00';
  if (aqi <= 200) return '#ff0000';
  if (aqi <= 300) return '#8f3f97';
  return '#7e0023';
}
function aqiClass(cat) {
  const map = { 'Good': 'aqi-good', 'Moderate': 'aqi-moderate', 'Unhealthy for Sensitive Groups': 'aqi-sensitive', 'Unhealthy': 'aqi-unhealthy', 'Very Unhealthy': 'aqi-very', 'Hazardous': 'aqi-hazardous' };
  return map[cat] || 'aqi-moderate';
}
function timeAgo(ts) {
  const diff = Math.floor((Date.now() - new Date(ts)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}
function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

// Route guard
function requireAuth(adminRequired = false) {
  const user = getUser();
  const token = getToken();
  if (!token || !user) { window.location.href = '/login.html'; return null; }
  if (adminRequired && user.role !== 'admin') { window.location.href = '/dashboard.html'; return null; }
  return user;
}
