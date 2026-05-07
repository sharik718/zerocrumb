const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();

router.get('/needy', (req, res) => {
  try {
    const file = path.join(__dirname, '..', 'data', 'needyPeople.json');
    if (fs.existsSync(file)) {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      return res.json(data);
    }
    return res.json([]);
  } catch (err) {
    console.error('needy route error', err);
    return res.status(500).json({ error: 'Failed to load needy data' });
  }
});

module.exports = router;
