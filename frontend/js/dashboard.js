'use strict';

// ════════════════════════════════════════════
//  UPICS Dashboard — Light Theme UI Logic
// ════════════════════════════════════════════

let currentUser = null;
let allZoneData = [];
let selectedZone = 'Bangalore';

let predChart = null;
let historyChart = null;
let leafletMap = null;
let mapMarkers = [];
let searchTimeout = null;


// INIT
document.addEventListener('DOMContentLoaded', async () => {

  currentUser = requireAuth(false);
  if (!currentUser) return;

  document.getElementById('navUser').textContent = currentUser.name;

  if (currentUser.city) selectedZone = currentUser.city;

  document.getElementById('breadCity').textContent = selectedZone;

  initMap();
  initSearch();

  await loadZoneData();

  setInterval(loadZoneData, 30000);

});


// LOGOUT
function logout(){
  clearAuth();
  window.location.href='/login.html';
}


// ═══════════════════════════════════════
// CITY SEARCH
// ═══════════════════════════════════════

function initSearch(){

  const input = document.getElementById('indiaSearch');
  const drop  = document.getElementById('searchDropdown');

  if(!input) return;

  input.addEventListener('input',()=>{

    clearTimeout(searchTimeout);

    searchTimeout=setTimeout(()=>{
      filterCities(input.value.trim());
    },200);

  });

  document.addEventListener('click',(e)=>{

    if(!e.target.closest('.nav-search-wrap'))
      drop.classList.remove('open');

  });

}

function filterCities(q){

  const drop=document.getElementById('searchDropdown');

  if(!q){
    drop.classList.remove('open');
    return;
  }

  const results = allZoneData.filter(c =>
    c.location.name.toLowerCase().includes(q.toLowerCase())
  );

  if(!results.length){

    drop.innerHTML=
    `<div style="padding:12px;text-align:center;color:#aaa;">
      No city found
     </div>`;

  }
  else{

    drop.innerHTML = results.map(c=>`

      <div class="search-item"
      onclick="selectCity('${c.location.name}')">

        <div class="search-item-title">
        ${c.location.name}
        </div>

        <div class="search-item-sub">
        ${c.location.city || 'India'}
        </div>

      </div>

    `).join('');

  }

  drop.classList.add('open');

}

function selectCity(city){

  const drop=document.getElementById('searchDropdown');
  const input=document.getElementById('indiaSearch');

  drop.classList.remove('open');
  input.value='';

  selectedZone=city;

  document.getElementById('breadCity').textContent=city;

  updateDashboard(city);

}


// ═══════════════════════════════════════
// DATA LOADING
// ═══════════════════════════════════════

async function loadZoneData(){

  try{

    const res = await api.summary();

    if(!res?.success) return;

    allZoneData = res.data;

    if(!allZoneData.length) return;

    if(!allZoneData.find(z => z.location.name === selectedZone)){
      selectedZone = allZoneData[0].location.name;
    }

    updateDashboard(selectedZone);
    renderCityTable(allZoneData);

  }
  catch(e){
    console.error('Data error', e);
  }

}


// ═══════════════════════════════════════
// DASHBOARD UPDATE
// ═══════════════════════════════════════

function updateDashboard(cityName){

  const rec = allZoneData.find(z => z.location.name === cityName);

  if(!rec) return;

  renderHero(rec);
  renderPollutants(rec);

  if(leafletMap){
    leafletMap.setView([rec.location.lat, rec.location.lng], 11);
  }

  updateMapMarkers();

  loadPredictionChart(cityName);
  loadHistoryChart(cityName);

}


// ═══════════════════════════════════════
// HERO
// ═══════════════════════════════════════

function renderHero(rec){

  const col = aqiColor(rec.aqi);

  document.getElementById('heroLocationTitle').innerHTML =
  `${rec.location.name} Air Quality Index (AQI)`;

  let timeStr = new Date(rec.timestamp).toLocaleTimeString([],{
    hour:'2-digit',
    minute:'2-digit'
  });

  let dateStr = new Date(rec.timestamp).toISOString().split('T')[0];

  document.getElementById('heroTime').innerHTML =
  `Last Updated: <b>${dateStr} ${timeStr}</b>`;

  document.getElementById('heroAqiNum').textContent = rec.aqi;
  document.getElementById('heroAqiNum').style.color = col;

  const badge=document.getElementById('heroBadge');
  badge.textContent = rec.aqiCategory;
  badge.style.color = col;

  document.getElementById('hl-pm25').innerHTML =
  `${rec.pm25} <span>µg/m³</span>`;

  document.getElementById('hl-pm10').innerHTML =
  `${rec.pm10} <span>µg/m³</span>`;

  document.getElementById('hl-temp').innerHTML =
  `${rec.weather?.temperature || '--'} <span>°C</span>`;

}


// ═══════════════════════════════════════
// POLLUTANTS
// ═══════════════════════════════════════

function renderPollutants(rec){

  const grid=document.getElementById('pollutantGrid');

  if(!grid) return;

  const pollutants=[
    {key:'pm25',label:'PM2.5'},
    {key:'pm10',label:'PM10'},
    {key:'no2',label:'NO₂'},
    {key:'co',label:'CO'},
    {key:'so2',label:'SO₂'},
    {key:'o3',label:'O₃'}
  ];

  grid.innerHTML = pollutants.map(p=>`

  <div class="glass-card p-card">

      <div class="p-left">
        <span class="p-name">${p.label}</span>
      </div>

      <div class="p-right">
        <div class="p-val">${rec[p.key] ?? '--'}</div>
        <div class="p-unit">µg/m³</div>
      </div>

  </div>

  `).join('');

}


// ═══════════════════════════════════════
// CITY TABLE
// ═══════════════════════════════════════

function renderCityTable(data){

  const t=document.getElementById('cityTableBody');
  if(!t) return;

  const sorted=[...data].sort((a,b)=>b.aqi-a.aqi).slice(0,10);

  t.innerHTML=sorted.map(z=>`

<tr>
<td style="font-weight:600;cursor:pointer"
onclick="selectCity('${z.location.name}')">

${z.location.name}

</td>

<td>
<span class="td-badge" style="background:${aqiColor(z.aqi)}">
${z.aqiCategory}
</span>
</td>

<td style="font-weight:700;">${z.aqi}</td>

<td>${z.pm25}</td>
<td>${z.pm10}</td>

<td>${z.weather?.temperature || '--'}°C</td>
<td>${z.weather?.windSpeed || '--'} km/h</td>

</tr>

`).join('');

}


// ═══════════════════════════════════════
// MAP
// ═══════════════════════════════════════

function initMap(){

  leafletMap=L.map('miniMap',{
    zoomControl:false,
    attributionControl:false
  }).setView([20.5937,78.9629],5);

  L.tileLayer(
  'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
  {maxZoom:18}).addTo(leafletMap);

}

function updateMapMarkers(){

  mapMarkers.forEach(m=>m.remove());
  mapMarkers=[];

  allZoneData.forEach(r=>{

    const col=aqiColor(r.aqi);

    const m=L.circleMarker(
    [r.location.lat,r.location.lng],
    {
      radius:12,
      color:col,
      fillColor:col,
      fillOpacity:0.8,
      weight:2
    }).addTo(leafletMap);

    m.bindPopup(`<strong>${r.location.name}</strong><br>AQI: ${r.aqi}`);

    mapMarkers.push(m);

  });

}


// ═══════════════════════════════════════
// AI FORECAST
// ═══════════════════════════════════════

async function loadPredictionChart(city){

  const res = await fetch(`/api/pollution/predict?location=${city}`);
  const data = await res.json();

  if(!data.success) return;

  const ctx=document.getElementById('predictionChart').getContext('2d');

  if(predChart) predChart.destroy();

  const labels=data.prediction.hourly.map(h=>`${h.hour}h`);
  const values=data.prediction.hourly.map(h=>h.predictedAQI);

  predChart=new Chart(ctx,{
    type:'line',
    data:{
      labels,
      datasets:[{
        data:values,
        borderColor:'#6366f1',
        tension:0.3,
        fill:true
      }]
    },
    options:{
      responsive:true,
      maintainAspectRatio:false
    }
  });

}


// ═══════════════════════════════════════
// HISTORY
// ═══════════════════════════════════════

async function loadHistoryChart(city){

  const res = await fetch(`/api/pollution/history?location=${city}`);
  const data = await res.json();

  if(!data.success) return;

  const ctx=document.getElementById('historyChart').getContext('2d');

  if(historyChart) historyChart.destroy();

  const labels=data.data.map(r=>new Date(r.timestamp).getHours()+":00");
  const values=data.data.map(r=>r.aqi);

  historyChart=new Chart(ctx,{
    type:'bar',
    data:{
      labels,
      datasets:[{
        data:values,
        backgroundColor:values.map(aqiColor)
      }]
    },
    options:{
      responsive:true,
      maintainAspectRatio:false
    }
  });

}


// ═══════════════════════════════════════
// AQI COLOR SCALE
// ═══════════════════════════════════════

function aqiColor(aqi){

  if(aqi<=50) return '#22c55e';
  if(aqi<=100) return '#eab308';
  if(aqi<=150) return '#f97316';
  if(aqi<=200) return '#ef4444';
  if(aqi<=300) return '#7e22ce';
  return '#7f1d1d';

}