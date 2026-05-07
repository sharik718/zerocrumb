const fridgeMapEl = document.getElementById('fridgeMap');
let fridgeMap;

function initFridgeMap() {
  fridgeMap = L.map('fridgeMap').setView([30.7333,76.7794],13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(fridgeMap);
}

async function locate() {
  return new Promise((resolve)=>{ navigator.geolocation?.getCurrentPosition(p=>resolve(p.coords),()=>resolve(null),{enableHighAccuracy:true}); });
}

async function fetchFridges(lat,lng) {
  try { const res = await fetch(`/api/fridges?lat=${lat}&lng=${lng}`); return await res.json(); } catch (e) { console.warn(e); return []; }
}

function renderFridges(list, coords) {
  const container = document.getElementById('fridgeList'); container.innerHTML='';
  list.forEach(f => {
    const el = document.createElement('div'); el.className='fridge-card';
    el.innerHTML = `<strong>${f.name}</strong><div class='muted'>${f.address||''}</div><div>Capacity: ${f.capacity}/${f.maxCapacity} • Freshness: ${f.freshness}</div><div class='muted'>Last update: ${new Date(f.updatedAt||Date.now()).toLocaleString()}</div>`;
    el.onclick = ()=>{ fridgeMap.setView([f.lat,f.lon],15); L.polyline([[coords.latitude,coords.longitude],[f.lat,f.lon]],{color:'#f59e0b'}).addTo(fridgeMap); };
    container.appendChild(el);
  });
}

document.getElementById('addToFridge').addEventListener('click', async ()=>{
  const coords = await locate();
  try { const res = await fetch('/api/fridges/add',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({donorLocation:coords})}); const data = await res.json(); alert(data.message||'Added'); } catch(e){alert('Failed');}
});

document.getElementById('volunteerUpdate').addEventListener('click', async ()=>{ alert('Volunteer update recorded (demo)'); });

(async ()=>{ initFridgeMap(); const coords = await locate(); const lat = coords?.latitude||30.7333; const lng = coords?.longitude||76.7794; if (coords) L.circleMarker([coords.latitude,coords.longitude],{radius:6,fillColor:'#34d399'}).addTo(fridgeMap); const fridges = await fetchFridges(lat,lng); renderFridges(fridges,{latitude:lat,longitude:lng}); fridges.forEach(f=>L.marker([f.lat,f.lon]).addTo(fridgeMap).bindPopup(f.name)); })();
