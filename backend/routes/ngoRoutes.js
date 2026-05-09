const express = require('express');
const router = express.Router();
const axios = require('axios');

// Helper: Haversine distance (km)
function haversine(lat1, lon1, lat2, lon2) {
  function toRad(x){return x*Math.PI/180;}
  const R = 6371; // km
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  const c = 2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R*c;
}

// GET /api/nearby-ngos?lat=..&lng=..&radius=5000
router.get('/api/nearby-ngos', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    const radius = parseInt(req.query.radius || '10000', 10);

    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    // Overpass QL: find common amenity types for NGOs / food help
    const q = `
      [out:json][timeout:25];
      (
        node(around:${radius},${lat},${lng})["amenity"~"food_bank|shelter|community_centre|community_kitchen|social_facility|charity"];
        way(around:${radius},${lat},${lng})["amenity"~"food_bank|shelter|community_centre|community_kitchen|social_facility|charity"];
        relation(around:${radius},${lat},${lng})["amenity"~"food_bank|shelter|community_centre|community_kitchen|social_facility|charity"];
      );
      out center;
    `;

    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://lz4.overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter'
    ];
    const body = 'data=' + encodeURIComponent(q);
    let json = null;
    for (const url of endpoints) {
      try {
        const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 20000 });
        const ctype = (resp.headers && resp.headers['content-type']) || '';
        if (resp.status < 200 || resp.status >= 300 || !ctype.includes('json')) {
          continue;
        }
        json = resp.data;
        break;
      } catch (e) {
        console.warn('Overpass endpoint failed:', url, e && e.message);
        continue;
      }
    }
    if (!json) {
      console.warn('All Overpass endpoints failed or returned non-JSON — falling back to seeded demo data if nearby');
      // try seeded fallback based on proximity to Chandigarh
      const seeded = getSeededNGOsIfNearby(lat, lng);
      if (seeded) return res.json(seeded);
      return res.json([]);
    }

    const results = (json.elements || []).map(el => {
      const tags = el.tags || {};
      const name = tags.name || tags['official_name'] || 'Unnamed';
      const latCoord = el.lat || (el.center && el.center.lat) || null;
      const lonCoord = el.lon || (el.center && el.center.lon) || null;
      const address = `${tags['addr:street']||''} ${tags['addr:housenumber']||''}`.trim() || tags['addr:full'] || tags['address'] || '';
      const phone = tags['contact:phone'] || tags.phone || null;
      const website = tags.website || tags.url || null;
      const email = tags.email || null;

      const distance = (latCoord && lonCoord) ? haversine(lat, lng, latCoord, lonCoord) : null;

      return { id: el.id, osmType: el.type, name, address, phone, website, email, lat: latCoord, lon: lonCoord, distance };
    }).filter(r=>r.lat && r.lon).sort((a,b)=> (a.distance||9999) - (b.distance||9999));

    if (!results || results.length === 0) {
      const seeded = getSeededNGOsIfNearby(lat, lng);
      if (seeded) return res.json(seeded);
    }

    return res.json(results);
  } catch (err) {
    console.error('Overpass NGOs error', err);
    return res.status(500).json({ error: 'Failed to fetch nearby NGOs' });
  }
});

// Return seeded Chandigarh NGOs if the requested point is near Chandigarh (within ~50km)
function getSeededNGOsIfNearby(lat, lng) {
  try {
    const chd = { lat: 30.7333, lon: 76.7794 };
    const d = haversine(lat, lng, chd.lat, chd.lon);
    if (isNaN(d) || d > 50) return null;
    // small seeded list for demo purposes
    return [
      { id: 'seed-1', name: 'Chandigarh Food Bank', address: 'Sector 17, Chandigarh', phone: '+91 172 2345678', website: '', lat: 30.7360, lon: 76.7798, distance: haversine(lat,lng,30.7360,76.7798) },
      { id: 'seed-2', name: 'Helping Hands NGO', address: 'Sector 22, Chandigarh', phone: '+91 172 2111222', website: '', lat: 30.7339, lon: 76.7750, distance: haversine(lat,lng,30.7339,76.7750) },
      { id: 'seed-3', name: 'City Shelter Chandigarh', address: 'Sector 9, Chandigarh', phone: '+91 172 2333444', website: '', lat: 30.7305, lon: 76.7870, distance: haversine(lat,lng,30.7305,76.7870) }
    ].sort((a,b)=> (a.distance||9999)-(b.distance||9999));
  } catch (e) {
    return null;
  }
}

module.exports = router;

// DEBUG: endpoint to return seeded NGOs for a given lat/lng (no Overpass call)
router.get('/api/debug/seeded', (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lng = parseFloat(req.query.lng);
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });
    const seeded = getSeededNGOsIfNearby(lat, lng);
    return res.json(seeded || []);
  } catch (e) {
    return res.status(500).json({ error: 'debug failed' });
  }
});
