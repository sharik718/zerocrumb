const express = require('express');
const router = express.Router();

function haversine(lat1, lon1, lat2, lon2) {
  function toRad(x){return x*Math.PI/180;}
  const R = 6371; const dLat = toRad(lat2-lat1); const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  const c = 2*Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); return R*c;
}

// GET /api/nearby-restaurants?lat=..&lng=..&radius=3000
router.get('/api/nearby-restaurants', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat); const lng = parseFloat(req.query.lng);
    const radius = parseInt(req.query.radius || '10000', 10);
    if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

    const q = `
      [out:json][timeout:25];
      (
        node(around:${radius},${lat},${lng})["amenity"~"restaurant|cafe|fast_food|food_court|pub|bar|bakery"];
        way(around:${radius},${lat},${lng})["amenity"~"restaurant|cafe|fast_food|food_court|pub|bar|bakery"];
        relation(around:${radius},${lat},${lng})["amenity"~"restaurant|cafe|fast_food|food_court|pub|bar|bakery"];
        node(around:${radius},${lat},${lng})["shop"~"supermarket|grocery|bakery|convenience"];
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
        const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, timeout: 20000 });
        const ctype = resp.headers.get('content-type') || '';
        if (!resp.ok || !ctype.includes('json')) {
          continue;
        }
        json = await resp.json();
        break;
      } catch (e) {
        console.warn('Overpass endpoint failed:', url, e && e.message);
        continue;
      }
    }
    if (!json) {
      console.warn('All Overpass endpoints failed or returned non-JSON — returning empty list');
      return res.json([]);
    }

    const results = (json.elements || []).map(el => {
      const tags = el.tags || {};
      const name = tags.name || 'Unnamed';
      const latCoord = el.lat || (el.center && el.center.lat) || null;
      const lonCoord = el.lon || (el.center && el.center.lon) || null;
      const address = `${tags['addr:street']||''} ${tags['addr:housenumber']||''}`.trim() || '';
      const phone = tags['contact:phone'] || tags.phone || null;
      const website = tags.website || tags.url || null;
      const cuisine = tags.cuisine || null;
      const distance = (latCoord && lonCoord) ? haversine(lat, lng, latCoord, lonCoord) : null;
      return { id: el.id, osmType: el.type, name, address, phone, website, cuisine, lat: latCoord, lon: lonCoord, distance };
    }).filter(r=>r.lat && r.lon).sort((a,b)=> (a.distance||9999) - (b.distance||9999));

    return res.json(results);
  } catch (err) {
    console.error('Overpass restaurants error', err);
    return res.status(500).json({ error: 'Failed to fetch nearby restaurants' });
  }
});

module.exports = router;
