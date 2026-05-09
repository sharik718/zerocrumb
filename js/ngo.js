// ngo.js - simplified initialization for NGO page (demo-first, then backend)
function haversineKm(lat1,lon1,lat2,lon2){
  const toRad = v=> v * Math.PI / 180;
  const R = 6371;
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Demo NGOs (Chandigarh) - used immediately for demo experience
const demoChandigarhNGOs = [
  { id: 'seed-1', name: 'Chandigarh Food Bank', address: 'Sector 17, Chandigarh', phone: '+91 172 2345678', lat: 30.7360, lon: 76.7798 },
  { id: 'seed-2', name: 'Helping Hands NGO', address: 'Sector 22, Chandigarh', phone: '+91 172 2111222', lat: 30.7339, lon: 76.7750 },
  { id: 'seed-3', name: 'City Shelter Chandigarh', address: 'Sector 9, Chandigarh', phone: '+91 172 2333444', lat: 30.7305, lon: 76.7870 }
];

let ngoMap = null;
let ngoUserMarker = null;
let ngoMarkers = new Map();

function renderNGOList(items){
  const listEl = document.getElementById('ngo-list');
  if (!listEl) return;
  if (!Array.isArray(items) || items.length === 0){
    listEl.innerHTML = '<div class="empty-state">No NGOs found nearby.</div>';
    document.getElementById('ngo-count')?.textContent = '0';
    return;
  }
  listEl.innerHTML = items.map(ngo=>`<div class="ngo-item" data-ngo-id="${ngo.id}"><div><strong>${ngo.name}</strong><div class="muted">${ngo.address||''} • ${ngo.distance?ngo.distance.toFixed(2)+' km':''}</div><div class="muted">${ngo.phone||''}</div></div><div class="actions"><button class="secondary" onclick="openOSMDirections(${ngo.lat}, ${ngo.lon})">Navigate</button><button class="primary" onclick="requestPickupFromNGO('${ngo.id}')">Request Pickup</button><button class="tertiary" onclick="showNGODetails('${ngo.id}')">Details</button></div></div>`).join('');
  document.getElementById('ngo-count')?.textContent = items.length;
}

// Open OpenStreetMap directions (tries to use user's current location if available)
window.openOSMDirections = function(lat, lon){
  const openDirect = (fromLat, fromLon) => {
    const from = `${fromLat},${fromLon}`;
    const to = `${lat},${lon}`;
    const url = `https://www.openstreetmap.org/directions?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
    window.open(url, '_blank');
  };

  if (navigator.geolocation){
    navigator.geolocation.getCurrentPosition(pos => {
      openDirect(pos.coords.latitude, pos.coords.longitude);
    }, () => {
      window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`, '_blank');
    }, { maximumAge: 60000 });
  } else {
    window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`, '_blank');
  }
};

function clearMapMarkers(){
  ngoMarkers.forEach(m=>{ try{ ngoMap.removeLayer(m); }catch(e){} });
  ngoMarkers.clear();
  if (ngoUserMarker && ngoMap){ try{ ngoMap.removeLayer(ngoUserMarker); }catch(e){} ngoUserMarker = null; }
}

function addMarkers(items){
  if (!ngoMap || typeof L === 'undefined') return;
  clearMapMarkers();
  items.forEach(ngo=>{
    const m = L.marker([ngo.lat, ngo.lon]).addTo(ngoMap).bindPopup(`<b>${ngo.name}</b><br>${ngo.address||''}<br>${ngo.phone?('Phone: '+ngo.phone):''}`);
    m.on('click', ()=> drawRouteTo(ngo.lat, ngo.lon));
    ngoMarkers.set(String(ngo.id), m);
  });
}

function showUserOnMap(lat,lng){
  if (!ngoMap || typeof L === 'undefined') return;
  if (ngoUserMarker) try{ ngoMap.removeLayer(ngoUserMarker); }catch(e){}
  const icon = L.divIcon({ className: 'user-marker', html: '<div class="pulse"></div><div class="dot"></div>', iconSize:[18,18] });
  ngoUserMarker = L.marker([lat,lng], { icon }).addTo(ngoMap).bindPopup('You are here');
  ngoMap.setView([lat,lng], 13);
}

function drawRouteTo(lat,lng){
  if (!ngoUserMarker || !ngoMap) return;
  const u = ngoUserMarker.getLatLng();
  const route = L.polyline([[u.lat,u.lng],[lat,lng]], { color: '#3388ff', weight: 4, dashArray: '6 6' }).addTo(ngoMap);
  ngoMap.fitBounds(route.getBounds(), { padding:[60,60] });
}

// Global helpers used by rendered buttons
window.focusOnNGO = (lat,lng,id)=>{ if (ngoMap) ngoMap.setView([lat,lng],15); const m = ngoMarkers.get(String(id)); if (m) m.openPopup(); if (ngoUserMarker) drawRouteTo(lat,lng); };
window.showNGODetails = (id)=>{ const el = document.querySelector(`.ngo-item[data-ngo-id="${id}"]`); if (!el) return alert('NGO details not found'); alert(el.innerText.replace(/\n\s+/g,'\n')); };
window.requestPickupFromNGO = (id)=>{ alert('Request pickup for NGO ' + id + ' (demo)'); };

async function loadDemoChandigarhNGOs(userLat,userLon){
  const items = demoChandigarhNGOs.map(i=>({ ...i, distance: haversineKm(userLat,userLon,i.lat,i.lon) })).sort((a,b)=>a.distance-b.distance);
  renderNGOList(items);
  addMarkers(items);
}

async function loadNearbyNGOs(lat,lng){
  const listEl = document.getElementById('ngo-list');
  if (listEl) listEl.innerHTML = '<div class="loading-spinner">Loading nearby NGOs…</div>';
  try{
    const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
    const res = await fetch(`${origin}/api/nearby-ngos?lat=${lat}&lng=${lng}&radius=10000`);
    if (!res.ok) throw new Error('Nearby NGOs fetch failed');
    const items = await res.json();
    if (!Array.isArray(items) || items.length===0) {
      // show demo if backend had no results
      await loadDemoChandigarhNGOs(lat,lng);
      return;
    }
    // compute distance if missing
    const enriched = items.map(it=>({ ...it, distance: it.distance || haversineKm(lat,lng,it.lat,it.lon) }));
    renderNGOList(enriched);
    addMarkers(enriched);
  }catch(e){
    console.warn('Nearby NGOs load failed, showing demo', e);
    await loadDemoChandigarhNGOs(lat,lng);
  }
}

async function initNGOPage(){
  const mapEl = document.getElementById('ngo-map');
  const listEl = document.getElementById('ngo-list');
  const locBtn = document.getElementById('location-btn');
  if (!listEl) return;

  // initialize map if Leaflet is available and map element exists
  if (mapEl && typeof L !== 'undefined'){
    ngoMap = L.map('ngo-map').setView([30.7333,76.7794],13);
    const primaryTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(ngoMap);

    // fallback to alternate OSM tiles if there is a tile error
    primaryTiles.on('tileerror', function(){
      try { primaryTiles.setUrl('https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png'); } catch(e){ console.warn('tile fallback failed', e); }
    });
    // ensure the container has a height and Leaflet can recalc size
    try{
      if (!mapEl.style.height || mapEl.clientHeight === 0) mapEl.style.height = '500px';
      setTimeout(()=>{ try{ ngoMap.invalidateSize(); }catch(e){ console.warn('invalidateSize failed', e); } }, 250);
    }catch(e){ /* ignore */ }
  }

  // show demo immediately, then overwrite when backend responds
  loadDemoChandigarhNGOs(30.7333,76.7794).catch(()=>{});

  // attempt to get user location and load nearby NGOs; fallback to Chandigarh
  if (navigator.geolocation){
    navigator.geolocation.getCurrentPosition(async pos=>{
      const lat=pos.coords.latitude, lng=pos.coords.longitude;
      if (ngoMap) showUserOnMap(lat,lng);
      await loadNearbyNGOs(lat,lng);
    }, async ()=>{
      const lat=30.7333, lng=76.7794; if (ngoMap) showUserOnMap(lat,lng); await loadNearbyNGOs(lat,lng);
    }, { maximumAge:60000 });
  } else {
    const lat=30.7333, lng=76.7794; if (ngoMap) showUserOnMap(lat,lng); await loadNearbyNGOs(lat,lng);
  }

  // bind location button
  locBtn?.addEventListener('click', ()=>{ if (navigator.geolocation){ navigator.geolocation.getCurrentPosition(async pos=>{ if (ngoMap) showUserOnMap(pos.coords.latitude,pos.coords.longitude); await loadNearbyNGOs(pos.coords.latitude,pos.coords.longitude); }, async ()=>{ const lat=30.7333,lng=76.7794; if (ngoMap) showUserOnMap(lat,lng); await loadNearbyNGOs(lat,lng); }); } else { loadNearbyNGOs(30.7333,76.7794); } });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ()=>{ initNGOPage().catch(e=>{ console.error('NGO init failed', e); }) });
} else {
  initNGOPage().catch(e=>{ console.error('NGO init failed', e); });
}
