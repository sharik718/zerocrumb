const express = require('express');
const router = express.Router();

// In-memory pickups store and SSE subscribers
const pickups = new Map(); // id -> pickup
const subscribers = new Map(); // id -> Set of res

const volunteers = [
  { name: 'Rajesh Kumar', phone: '+91-98765-43210' },
  { name: 'Priya Singh', phone: '+91-98765-43211' },
  { name: 'Amit Patel', phone: '+91-98765-43212' },
  { name: 'Kavya Sharma', phone: '+91-98765-43213' }
];

function broadcastUpdate(pickupId, payload) {
  const set = subscribers.get(String(pickupId));
  if (!set) return;
  const data = JSON.stringify(payload);
  for (const res of set) {
    try {
      res.write(`data: ${data}\n\n`);
    } catch (e) {
      // ignore
    }
  }
}

function scheduleLifecycle(pickup) {
  // Assign volunteer after 3s
  setTimeout(() => {
    pickup.status = 'volunteer_assigned';
    pickup.volunteer = volunteers[Math.floor(Math.random()*volunteers.length)];
    pickup.updatedAt = new Date().toISOString();
    pickups.set(pickup.id, pickup);
    broadcastUpdate(pickup.id, pickup);
  }, 3000);

  // On the way after 9s
  setTimeout(() => {
    pickup.status = 'on_the_way';
    pickup.updatedAt = new Date().toISOString();
    pickups.set(pickup.id, pickup);
    broadcastUpdate(pickup.id, pickup);
  }, 9000);

  // Delivered after 18s
  setTimeout(() => {
    pickup.status = 'delivered';
    pickup.updatedAt = new Date().toISOString();
    pickups.set(pickup.id, pickup);
    broadcastUpdate(pickup.id, pickup);
  }, 18000);
}

// POST /pickup-request
router.post('/pickup-request', (req, res) => {
  try {
    const { ngoId, preferredTime, donorLocation } = req.body || {};
    const id = Date.now();
    const pickup = {
      id,
      ngoId: ngoId || null,
      donorLocation: donorLocation || null,
      preferredTime: preferredTime || null,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    pickups.set(id, pickup);
    // notify any subscribers (rare at this time)
    broadcastUpdate(id, pickup);

    // schedule lifecycle simulation
    scheduleLifecycle(pickup);

    return res.json({ success: true, pickup });
  } catch (err) {
    console.error('pickup-request error', err);
    return res.status(500).json({ success: false, error: 'Failed to create pickup' });
  }
});

// GET /pickup/:id
router.get('/pickup/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const p = pickups.get(id);
    if (!p) return res.status(404).json({ error: 'Pickup not found' });
    return res.json(p);
  } catch (err) {
    console.error('pickup get error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /pickups
router.get('/pickups', (req, res) => {
  try {
    return res.json(Array.from(pickups.values()));
  } catch (err) {
    console.error('pickups list error', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// SSE subscribe: GET /pickup/subscribe/:id
router.get('/pickup/subscribe/:id', (req, res) => {
  const id = String(req.params.id);
  // headers for SSE
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders?.();

  // send initial comment
  res.write(': connected\n\n');

  if (!subscribers.has(id)) subscribers.set(id, new Set());
  subscribers.get(id).add(res);

  // remove on close
  req.on('close', () => {
    const set = subscribers.get(id);
    if (set) { set.delete(res); if (set.size === 0) subscribers.delete(id); }
  });
});

module.exports = router;
