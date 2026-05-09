const express = require('express');
const router = express.Router();

// Basic CRUD API to manage persisted entities with MongoDB
const NGO = require('../models/NGO');
const Restaurant = require('../models/Restaurant');
const Donation = require('../models/Donation');
const Volunteer = require('../models/Volunteer');
const Pickup = require('../models/Pickup');
const User = require('../models/User');
const Verification = require('../models/Verification');

// Create NGO
router.post('/api/ngos', async (req, res) => {
  try {
    const ngo = new NGO(req.body);
    await ngo.save();
    res.json({ success: true, ngo });
  } catch (err) {
    console.error('Create NGO error', err);
    res.status(500).json({ success: false, error: 'Failed to create NGO' });
  }
});

// List NGOs
router.get('/api/ngos', async (req, res) => {
  try {
    const ngos = await NGO.find().limit(200);
    res.json(ngos);
  } catch (err) {
    console.error('List NGOs error', err);
    res.status(500).json({ error: 'Failed to list NGOs' });
  }
});

// Create volunteer
router.post('/api/volunteers', async (req, res) => {
  try {
    const v = new Volunteer(req.body);
    await v.save();
    res.json({ success: true, volunteer: v });
  } catch (err) {
    console.error('Create volunteer error', err);
    res.status(500).json({ error: 'Failed to create volunteer' });
  }
});

// List volunteers
router.get('/api/volunteers', async (req, res) => {
  try {
    const list = await Volunteer.find().limit(200);
    res.json(list);
  } catch (err) {
    console.error('List volunteers error', err);
    res.status(500).json({ error: 'Failed to list volunteers' });
  }
});

// Create donation
router.post('/api/donations', async (req, res) => {
  try {
    const d = new Donation(req.body);
    await d.save();
    res.json({ success: true, donation: d });
  } catch (err) {
    console.error('Create donation error', err);
    res.status(500).json({ error: 'Failed to create donation' });
  }
});

// List donations
router.get('/api/donations', async (req, res) => {
  try {
    const list = await Donation.find().limit(200).populate('ngoId').populate('donorId');
    res.json(list);
  } catch (err) {
    console.error('List donations error', err);
    res.status(500).json({ error: 'Failed to list donations' });
  }
});

// Create pickup (persisted)
router.post('/api/pickups', async (req, res) => {
  try {
    const p = new Pickup(req.body);
    await p.save();
    res.json({ success: true, pickup: p });
  } catch (err) {
    console.error('Create pickup error', err);
    res.status(500).json({ error: 'Failed to create pickup' });
  }
});

// List pickups
router.get('/api/pickups', async (req, res) => {
  try {
    const list = await Pickup.find().limit(200).populate('donationId').populate('volunteerId');
    res.json(list);
  } catch (err) {
    console.error('List pickups error', err);
    res.status(500).json({ error: 'Failed to list pickups' });
  }
});

// Verify user details (simple lookup by email or phone)
router.post('/api/users/verify', async (req, res) => {
  try {
    const { email, phone } = req.body || {};

    if (!email && !phone) {
      return res.status(400).json({ success: false, error: 'Provide email or phone to verify' });
    }

    const query = {};
    if (email) query.email = String(email).toLowerCase();
    if (phone) query.phone = String(phone);

    const user = await User.findOne(query).lean();

    if (!user) {
      return res.json({ success: false, verified: false, message: 'User not found' });
    }

    return res.json({ success: true, verified: true, user });
  } catch (err) {
    console.error('User verify error', err);
    res.status(500).json({ success: false, error: 'Failed to verify user' });
  }
});

// Receive smart-scan verification and persist
router.post('/api/smart-scan', async (req, res) => {
  try {
    const { barcode, productData, expiryDate, qualityChecks, verifiedBy } = req.body || {};

    const v = new Verification({
      barcode,
      productData,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      qualityChecks: qualityChecks || {},
      verifiedBy: verifiedBy || {}
    });

    await v.save();

    res.json({ success: true, verification: v });
  } catch (err) {
    console.error('Smart-scan save error', err);
    res.status(500).json({ success: false, error: 'Failed to save verification' });
  }
});

module.exports = router;
