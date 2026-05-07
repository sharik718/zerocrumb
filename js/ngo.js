// ngo.js - helper for ngo.html (auto-location, Overpass-backed nearby NGOs, routing)
document.addEventListener('DOMContentLoaded', () => {
  const mapEl = document.getElementById('ngo-map');
  const listEl = document.getElementById('ngo-list');
  const locBtn = document.getElementById('location-btn');

  if (!mapEl || !listEl) return;

  window.ngoMap = L.map('ngo-map').setView([30.7333,76.7794],13); // default to Chandigarh for testing
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(window.ngoMap);

  let userMarker = null;
  let markers = new Map();
  let routeLayer = null;

  function showLoading() { listEl.innerHTML = '<div class="loading-spinner">Locating and fetching nearby NGOs…</div>'; }
  function showEmpty(){ listEl.innerHTML = '<div class="empty-state">No NGOs found nearby.</div>'; }

  async function fetchAndRender(lat, lng) {
    try {
      showLoading();
      // Use relative API path so the frontend works when served from the same host/origin
      const url = `/api/nearby-ngos?lat=${lat}&lng=${lng}&radius=10000`;
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!res.ok) throw new Error('Overpass error');
      const ngos = await res.json();

      // clear previous markers
      markers.forEach(m => ngoMap.removeLayer(m));
      markers.clear();
      if (routeLayer) { ngoMap.removeLayer(routeLayer); routeLayer = null; }

      if (!Array.isArray(ngos) || ngos.length === 0) { showEmpty(); return; }

      // render list
      listEl.innerHTML = ngos.map(ngo => {
        const d = ngo.distance ? `${ngo.distance.toFixed(2)} km` : '';
        return `
          <div class="ngo-item" data-ngo-id="${ngo.id}">
            <div>
              <strong>${ngo.name}</strong>
              <div class="muted">${ngo.address || ''} • ${d}</div>
              <div class="muted">${ngo.phone?('Phone: '+ngo.phone):''} ${ngo.website?('<a href="'+ngo.website+'" target="_blank">Website</a>':'')}</div>
            </div>
            <div class="actions">
              <button class="secondary" onclick="focusOnNGO(${ngo.lat}, ${ngo.lon}, ${ngo.id})">Navigate</button>
              <button class="primary" onclick="requestPickupFromNGO(${ngo.id})">Request Pickup</button>
            </div>
          </div>
        `;
      }).join('');

      // add markers
      ngos.forEach(ngo => {
        const m = L.marker([ngo.lat, ngo.lon]).addTo(ngoMap).bindPopup(`<b>${ngo.name}</b><br>${ngo.address||''}`);
        m.on('click', ()=> drawRouteTo(ngo.lat, ngo.lon));
        markers.set(ngo.id, m);
      });

      document.getElementById('ngo-count')?.textContent = ngos.length;
    } catch (err) {
      console.error('NGO fetch error', err);
      listEl.innerHTML = '<div class="empty-state">Failed to load nearby NGOs.</div>';
    }
  }

  function showUser(lat, lng) {
    if (userMarker) ngoMap.removeLayer(userMarker);
    const icon = L.divIcon({ className: 'user-marker', html: '<div class="pulse"></div><div class="dot"></div>', iconSize:[18,18] });
    userMarker = L.marker([lat, lng], { icon }).addTo(ngoMap).bindPopup('You are here');
    ngoMap.setView([lat, lng], 13);
  }

  function drawRouteTo(lat, lng) {
    if (!userMarker) return; // need user position
    const userLatLng = userMarker.getLatLng();
    if (routeLayer) ngoMap.removeLayer(routeLayer);
    routeLayer = L.polyline([[userLatLng.lat, userLatLng.lng], [lat, lng]], { color: '#3388ff', weight: 4, dashArray: '6 6' }).addTo(ngoMap);
    ngoMap.fitBounds(routeLayer.getBounds(), { padding: [60,60] });
  }

  // expose focus used in HTML buttons
  window.focusOnNGO = (lat, lng, id) => {
    ngoMap.setView([lat, lng], 15);
    const m = markers.get(id);
    if (m) m.openPopup();
    drawRouteTo(lat, lng);
  };

  // initial attempt to get location; if denied, fallback to Chandigarh (30.7333,76.7794)
  async function locateAndLoad() {
    showLoading();
    if (!navigator.geolocation) {
      const f = { lat: 30.7333, lng: 76.7794 };
      showUser(f.lat, f.lng);
      await fetchAndRender(f.lat, f.lng);
      return;
    }

    navigator.geolocation.getCurrentPosition(async pos => {
      const lat = pos.coords.latitude, lng = pos.coords.longitude;
      showUser(lat, lng);
      await fetchAndRender(lat, lng);
    }, async (err) => {
      console.warn('Geolocation failed, using fallback Chandigarh', err && err.message);
      const f = { lat: 30.7333, lng: 76.7794 };
      showUser(f.lat, f.lng);
      await fetchAndRender(f.lat, f.lng);
    }, { maximumAge:60000 });
  }

  // bind button to refresh location
  locBtn?.addEventListener('click', () => locateAndLoad());

  // start on load
  locateAndLoad();
});
