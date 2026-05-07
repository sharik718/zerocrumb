const express = require('express');
const router = express.Router();

router.get('/api/impact', (req, res) => {
  try {
    res.json({ mealsSaved:1240, ngos:42, donations:512, co2:1200, families:340, volunteers:56, feed:[{title:'Pickup completed', desc:'Volunteer A delivered 20 meals'},{title:'New NGO added', desc:'Hope Shelter joined the network'}], trend:{labels:['Mon','Tue','Wed','Thu','Fri'], values:[100,120,140,160,180]} });
  } catch (err) { res.status(500).json({ error: 'Failed' }); }
});

// Seed demo data endpoint
router.post('/api/seed-demo', (req, res)=>{
  // In real app we would seed DB. For demo, just return success.
  res.json({ success:true, message:'Demo seed executed (in-memory demo)' });
});

module.exports = router;
