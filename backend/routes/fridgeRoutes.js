const express = require('express');
const router = express.Router();
const NGOModel = require('../models/NGO');

// Simple fridge representation stored in memory for now, but DB-aware
const fridges = [
  { id:1, name:'Sector 8 Fridge', address:'Near Market', lat:30.731, lon:76.776, capacity:12, maxCapacity:50, freshness:'Good', updatedAt: Date.now() },
  { id:2, name:'Sector 17 Community Fridge', address:'Community Center', lat:30.7335, lon:76.789, capacity:3, maxCapacity:40, freshness:'Fair', updatedAt: Date.now() }
];

router.get('/api/fridges', async (req, res) => {
  // In a real deployment, this would query DB by proximity
  res.json(fridges);
});

router.post('/api/fridges/add', async (req, res) => {
  // accept a donation addition; increment nearest fridge capacity
  const { donorLocation } = req.body || {};
  // pick nearest
  let best = null; let bestD = Infinity;
  fridges.forEach(f=>{ if (donorLocation) { const dx = f.lat - donorLocation.latitude; const dy = f.lon - donorLocation.longitude; const d=Math.sqrt(dx*dx+dy*dy); if (d<bestD){bestD=d;best=f;} } });
  if (!best) best = fridges[0];
  best.capacity = Math.min(best.maxCapacity, best.capacity+1);
  best.updatedAt = Date.now();
  res.json({ success:true, message:`Added to ${best.name}`, fridge:best });
});

module.exports = router;
