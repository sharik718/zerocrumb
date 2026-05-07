const express = require('express');

module.exports = function(genAI){
  const router = express.Router();

  // In-memory stores for demo
  const donations = [];
  const pickups = [];

  // POST /donate - record a donation (simple, in-memory)
  router.post('/donate', (req, res) => {
    try {
      const { foodName, quantity, freshness, expiry, type, pickupAvailable, location, notes } = req.body;
      if (!foodName || !quantity) return res.status(400).json({ success:false, error:'Invalid payload' });

      const donation = {
        id: Date.now(),
        foodName, quantity, freshness, expiry, type, pickupAvailable, location, notes,
        status: 'scheduled', createdAt: new Date().toISOString()
      };

      donations.push(donation);

      return res.json({ success:true, donation });
    } catch (err) {
      console.error('donate error', err);
      return res.status(500).json({ success:false, error:'Server error' });
    }
  });

  // POST /pickup-request - create a pickup job
  router.post('/pickup-request', (req, res) => {
    try {
      const { ngoId, preferredTime } = req.body;
      const pickup = { id: Date.now(), ngoId, preferredTime, status:'pending', createdAt:new Date().toISOString() };

      // simulate volunteer assignment after short delay (demo)
      setTimeout(() => {
        pickup.status = 'volunteer_assigned';
        pickup.volunteer = { name: 'Volunteer A', phone: '+91-90000-11111' };
      }, 3000);

      // simulate pickup on the way
      setTimeout(() => { pickup.status = 'on_the_way'; }, 9000);
      // simulate delivered
      setTimeout(() => { pickup.status = 'delivered'; }, 18000);

      pickups.push(pickup);

      return res.json({ success:true, pickup });
    } catch (err) {
      console.error('pickup error', err);
      return res.status(500).json({ success:false, error:'Server error' });
    }
  });

  // GET /pickup/:id - return pickup status
  router.get('/pickup/:id', (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      const p = pickups.find(x => x.id === id);
      if (!p) return res.status(404).json({ error: 'Pickup not found' });
      return res.json(p);
    } catch (err) {
      console.error('pickup get error', err);
      return res.status(500).json({ error: 'Server error' });
    }
  });

  // GET /pickups - list all pickups
  router.get('/pickups', (req, res) => {
    try {
      return res.json(pickups);
    } catch (err) {
      console.error('pickups list error', err);
      return res.status(500).json({ error: 'Server error' });
    }
  });

  // GET /donations - list donations (demo only)
  router.get('/donations', (req, res) => {
    try {
      return res.json(donations);
    } catch (err) {
      console.error('donations list error', err);
      return res.status(500).json({ error: 'Server error' });
    }
  });

  // POST /donation-ai - donation-specific AI advice
  router.post('/donation-ai', async (req, res) => {
    try {
      const userMessage = req.body.message || '';
      if (!genAI) return res.status(500).json({ error: 'AI not configured' });

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are ZeroCrumb Donation Assistant. Provide concise guidance for donating food. Answer:
- Whether the food is safe to donate
- How to store or refrigerate before pickup
- Which nearby NGOs or shelters are suitable
- Urgent steps if donation is perishable
Be friendly and actionable.

User: ${userMessage}
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return res.json({ reply: text });
    } catch (err) {
      console.error('donation-ai error', err);
      return res.status(500).json({ error: 'AI server error' });
    }
  });

  return router;
};
