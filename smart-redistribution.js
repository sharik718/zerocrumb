// Smart Redistribution page
const aiBox = document.getElementById('aiBox');
let map, userMarker;

function initMap() {
  map = L.map('map').setView([30.7333,76.7794], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
}

async function locateUser() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(p => resolve(p.coords), () => resolve(null), { enableHighAccuracy:true, timeout:8000 });
  });
}

function showNGOs(list, userCoords) {
  const container = document.getElementById('ngos');
  container.innerHTML = '';
  list.forEach(n => {
    const el = document.createElement('div');
    el.className = 'ngo-card';
    el.innerHTML = `<strong>${n.name}</strong><div class="muted">${n.address||''}</div><div>Distance: ${n.distance?.toFixed(2)||'N/A'} km</div><div>Status: <span>${n.status||'open'}</span></div>`;
    el.onclick = () => {
      map.setView([n.lat,n.lon],15);
      L.polyline([[userCoords.latitude,userCoords.longitude],[n.lat,n.lon]],{color:'#10b981'}).addTo(map);
    };
    container.appendChild(el);
  });
}

async function fetchNearbyNGOs(lat,lng) {
  try {
    const res = await fetch(`/api/nearby-ngos?lat=${lat}&lng=${lng}&radius=8000`);
    return await res.json();
  } catch (e) { console.warn('NGO fetch failed', e); return []; }
}

document.getElementById('createDonation').addEventListener('click', async ()=>{
  const items = document.getElementById('items').value;
  const pickup = document.getElementById('pickupAvailable').value === 'true';
  aiBox.textContent = 'Analyzing best redistribution option...';
  const coord = await locateUser();
  const body = { items, pickupAvailable: pickup, donorLocation: coord };
  try {
    const res = await fetch('/api/donations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data = await res.json();
    // call smart redistribution AI endpoint
    const aiRes = await fetch('/api/smart-redistribute',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({donation:data.donation, location:coord})});
    const rec = await aiRes.json();
    aiBox.textContent = rec.recommendation || 'No recommendation available';
    if (rec.suggestedNGO) {
      showNGOs([rec.suggestedNGO], coord);
    }
  } catch (e) { console.error(e); aiBox.textContent = 'Failed to create donation'; }
});

(async function(){ initMap(); const coords = await locateUser(); if (coords) { map.setView([coords.latitude,coords.longitude],13); userMarker = L.circleMarker([coords.latitude,coords.longitude],{radius:8,fillColor:'#10b981',color:'#fff'}).addTo(map); const ngos = await fetchNearbyNGOs(coords.latitude,coords.longitude); showNGOs(ngos,coords); } else { const ngos = await fetchNearbyNGOs(30.7333,76.7794); showNGOs(ngos,{latitude:30.7333,longitude:76.7794}); } })();
