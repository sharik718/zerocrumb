const express = require('express');
const router = express.Router();

// POST /api/predict-waste - returns prediction summary
router.post('/api/predict-waste', async (req, res) => {
  try {
    // Ideally call AI model here. For now, respond with live-ready structure.
    const response = {
      safePercent: 52,
      atRiskPercent: 28,
      urgentPercent: 20,
      predictions: [
        { item: 'Rice', risk: 85, advice: 'Donate or cook into meals' },
        { item: 'Milk', risk: 72, advice: 'Use within 24 hours or freeze' },
        { item: 'Bread', risk: 60, advice: 'Convert to breadcrumbs or pudding' }
      ]
    };
    res.json(response);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Prediction failed' }); }
});

module.exports = router;
