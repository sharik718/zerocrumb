const express = require('express');
const router = express.Router();
const NGO = require('../models/NGO');

// POST /api/smart-redistribute
router.post('/api/smart-redistribute', async (req, res) => {
  try {
    const { donation, location } = req.body || {};
    // Find nearest NGO in DB
    let nearest = null;
    if (location && location.latitude) {
      const ngos = await NGO.find().limit(200);
      let best = Infinity;
      ngos.forEach(n => {
        if (n.lat && n.lon) {
          const dx = n.lat - location.latitude; const dy = n.lon - location.longitude;
          const d = Math.sqrt(dx*dx+dy*dy);
          if (d < best) { best = d; nearest = n; }
        }
      });
    }

    if (!nearest) {
      // fallback suggestion
      return res.json({ recommendation: 'Nearest NGO not found. Suggest Chandigarh Community Shelter (2.1 km).', suggestedNGO: { name: 'Chandigarh Community Shelter', lat:30.735, lon:76.78, address:'Sector 17' } });
    }

    // simple availability logic: if capacityEstimate > 50 assume ok
    const status = (nearest.capacityEstimate || 0) > 20 ? 'accepting' : 'full';
    if (status === 'accepting') {
      return res.json({ recommendation: `Assigning to ${nearest.name} (${(best*111).toFixed(1)} km)`, suggestedNGO: nearest });
    } else {
      return res.json({ recommendation: `${nearest.name} appears full. Suggesting alternate: Chandigarh Community Shelter`, suggestedNGO: { name: 'Chandigarh Community Shelter', lat:30.735, lon:76.78, address:'Sector 17' } });
    }
  } catch (err) { console.error(err); res.status(500).json({ error: 'AI redistribution failed' }); }
});

module.exports = router;
