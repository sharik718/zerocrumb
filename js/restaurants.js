// restaurants.js - fetch nearby restaurants via backend Overpass route
async function initRestaurantsPage(){
  const mapEl = document.getElementById('restaurant-map');
  const listEl = document.getElementById('restaurant-list');
  if (!mapEl || !listEl) return;
  window.restMap = L.map('restaurant-map').setView([30.7333,76.7794],13); // Chandigarh default for testing
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(window.restMap);

  let userMarker = null;
  let routeLayer = null;

  function showUser(lat,lng){
    if (userMarker) restMap.removeLayer(userMarker);
    const icon = L.divIcon({ className: 'user-marker', html: '<div class="pulse"></div><div class="dot"></div>', iconSize:[18,18] });
    userMarker = L.marker([lat,lng], { icon }).addTo(restMap).bindPopup('You are here');
    restMap.setView([lat,lng], 13);
  }

  function drawRoute(lat,lng){
    if (!userMarker) return;
    const u = userMarker.getLatLng();
    if (routeLayer) restMap.removeLayer(routeLayer);
    routeLayer = L.polyline([[u.lat,u.lng],[lat,lng]], { color:'#ff6600', weight:4, dashArray:'6 6' }).addTo(restMap);
    restMap.fitBounds(routeLayer.getBounds(), { padding:[60,60] });
  }
  // expose for external callers
  window.drawRoute = drawRoute;
  window.showUserLocationOnRestaurantsMap = showUser;

  // Try to auto-detect location and load nearby restaurants; fallback to Chandigarh
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async pos=>{
      const lat=pos.coords.latitude, lng=pos.coords.longitude;
      showUser(lat,lng);
      await loadNearbyRestaurants(lat,lng);
    }, async ()=>{
      // fallback: Chandigarh
      const lat=30.7333, lng=76.7794;
      showUser(lat,lng);
      await loadNearbyRestaurants(lat,lng);
    }, { maximumAge:60000 });
  } else {
    const lat=30.7333, lng=76.7794;
    showUser(lat,lng);
    await loadNearbyRestaurants(lat,lng);
  }

  // wire demo "Find restaurants near me" button
  const findBtn = document.getElementById('find-restaurants-btn');
  if (findBtn) findBtn.addEventListener('click', async ()=>{
    if (navigator.geolocation){
      navigator.geolocation.getCurrentPosition(async pos=>{
        const lat=pos.coords.latitude, lng=pos.coords.longitude;
        showUser(lat,lng);
        await loadDemoChandigarhRestaurants(lat,lng);
      }, async ()=>{
        // fallback to Chandigarh center
        const lat=30.7333, lng=76.7794;
        showUser(lat,lng);
        await loadDemoChandigarhRestaurants(lat,lng);
      });
    } else {
      const lat=30.7333, lng=76.7794;
      showUser(lat,lng);
      await loadDemoChandigarhRestaurants(lat,lng);
    }
  });
}

// Demo dataset for Chandigarh restaurants
const demoChandigarh = [
  { id: 1001, name: 'Indian Coffee House', lat: 30.7345, lon: 76.7860, address: 'Sector 17, Chandigarh', cuisine: 'Cafe', discount: 30, originalPrice: 200 },
  { id: 1002, name: 'Black Lotus Bistro', lat: 30.7358, lon: 76.7801, address: 'Sector 35, Chandigarh', cuisine: 'Indian', discount: 40, originalPrice: 350 },
  { id: 1003, name: 'Swagath Sweets', lat: 30.7370, lon: 76.7770, address: 'Sector 22, Chandigarh', cuisine: 'Bakery', discount: 25, originalPrice: 120 },
  { id: 1004, name: 'Café 17', lat: 30.7300, lon: 76.7805, address: 'Sector 17 Market', cuisine: 'Cafe', discount: 35, originalPrice: 180 },
  { id: 1005, name: 'Sector 17 Dhaba', lat: 30.7340, lon: 76.7780, address: 'Near Sector 17', cuisine: 'Indian', discount: 50, originalPrice: 250 }
];

function haversineKm(lat1,lon1,lat2,lon2){
  const toRad = v=> v * Math.PI / 180;
  const R = 6371; // km
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

async function loadDemoChandigarhRestaurants(userLat,userLon){
  const listEl = document.getElementById('restaurant-list');
  if (listEl) listEl.innerHTML = '<div class="loading">Loading demo restaurants…</div>';
  try{
    const items = demoChandigarh.map(it=>{
      const distance = haversineKm(userLat,userLon,it.lat,it.lon);
      return Object.assign({}, it, { distance });
    }).sort((a,b)=>a.distance-b.distance);

    // render list
    listEl.innerHTML = items.map(it=>`<div class="restaurant-card" data-id="${it.id}"><strong>${it.name}</strong><div class="muted">${it.address||''}</div><div class="muted">${it.distance?it.distance.toFixed(2)+' km':''}</div><div>Discount ${it.discount}% • Avg. ₹${it.originalPrice}</div><div><button class="primary" onclick="orderSurplus(${it.id})">Order Surplus</button> <button class="secondary" onclick="focusRestaurant(${it.lat},${it.lon})">Navigate</button></div></div>`).join('');

    // markers
    items.forEach(it=>{
      const m = L.marker([it.lat,it.lon]).addTo(window.restMap).bindPopup(`<b>${it.name}</b><br>${it.address||''}<br>Discount ${it.discount}%`);
      m.on('click', ()=> drawRoute(it.lat, it.lon));
    });

    // update stats
    const discountCount = items.reduce((s,i)=> s + (i.discount?1:0), 0);
    document.getElementById('restaurant-count').textContent = items.length;
    document.getElementById('discount-count').textContent = discountCount;
  }catch(e){ console.error(e); if (listEl) listEl.innerHTML = '<div class="empty-state">Failed to load demo</div>'; }
}

async function loadNearbyRestaurants(lat,lng){
  const listEl = document.getElementById('restaurant-list');
  if (listEl) listEl.innerHTML = '<div class="loading">Loading nearby restaurants…</div>';
  try {
    const origin = (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol !== 'file:') ? window.location.origin : 'http://localhost:5000';
    const res = await fetch(`${origin}/api/nearby-restaurants?lat=${lat}&lng=${lng}&radius=3000`);
    if (!res.ok) {
      console.warn('Nearby restaurants fetch failed', res.status, res.statusText);
      throw new Error('Failed to fetch nearby restaurants');
    }
    const items = await res.json();
    if (!Array.isArray(items) || items.length===0){ listEl.innerHTML = '<div class="empty-state">No results</div>'; return; }
    // build marker mapping and interactive list
    let markerMap = new Map();
    listEl.innerHTML = items.map(it=>`<div class="restaurant-card" data-id="${it.id}"><strong>${it.name}</strong><div class="muted">${it.address||''}</div><div class="muted">${it.distance?it.distance.toFixed(2)+' km':''}</div><div><button class="primary" onclick="orderSurplus(${it.id})">Order Surplus</button> <button class="secondary" onclick="focusRestaurant(${it.lat},${it.lon})">Navigate</button></div></div>`).join('');
    // put markers
    items.forEach(it=>{
      const m = L.marker([it.lat,it.lon]).addTo(window.restMap).bindPopup(`<b>${it.name}</b><br>${it.address||''}`);
      m.on('click', ()=> drawRoute(it.lat, it.lon));
      markerMap.set(it.id, m);
    });
  } catch (err){ console.error(err); if (listEl) listEl.innerHTML = '<div class="empty-state">Failed to load</div>'; }
}

function focusRestaurant(lat,lng){ if (window.restMap) { window.restMap.setView([lat,lng],15); if (typeof drawRoute === 'function') drawRoute(lat,lng); } }

function orderSurplus(id){ alert('Order surplus flow not implemented in demo.'); }

document.addEventListener('DOMContentLoaded', ()=>{ if (document.getElementById('restaurant-map')) initRestaurantsPage(); });
