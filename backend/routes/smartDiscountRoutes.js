const express = require('express');
const router = express.Router();
const Discount = require('../models/Discount');
const Rescue = require('../models/Rescue');

// Note: For demo mode, if Mongo is not connected, fall back to in-memory arrays
let demoDiscounts = [];
let demoRescues = [];

// Helper to detect DB availability
function useDB(){
  return !!(Discount && Discount.find);
}

// GET discounts
router.get('/api/discounts', async (req, res) => {
  try {
    const { sellerType, sellerId } = req.query;
    if (useDB()) {
      const q = {};
      if (sellerType) q.sellerType = sellerType;
      if (sellerId) q.sellerId = sellerId;
      const items = await Discount.find(q).sort({ createdAt: -1 }).limit(500).lean();
      return res.json(items);
    }
    let items = demoDiscounts.slice();
    if (sellerType) items = items.filter(x=>String(x.sellerType).toLowerCase()===String(sellerType).toLowerCase());
    if (sellerId) items = items.filter(x=>String(x.sellerId)===String(sellerId));
    return res.json(items);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to fetch discounts' }); }
});

// GET discounts by seller id (convenience)
router.get('/api/discounts/seller/:sellerId', async (req, res) => {
  try {
    const id = req.params.sellerId;
    if (useDB()){
      const items = await Discount.find({ sellerId: id }).sort({ createdAt:-1 }).lean();
      return res.json(items);
    }
    const items = demoDiscounts.filter(x=>String(x.sellerId)===String(id));
    return res.json(items);
  } catch (err){ console.error(err); res.status(500).json({ error:'Failed' }); }
});

// Update a discount (partial)
router.put('/api/discounts/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const body = req.body || {};
    if (useDB()){
      const item = await Discount.findOne({ _id: id });
      if (!item) return res.status(404).json({ error:'Not found' });
      Object.keys(body).forEach(k=>{ item[k]=body[k]; });
      await item.save();
      return res.json({ success:true, item });
    }
    const idx = demoDiscounts.findIndex(x=>String(x.id)===String(id) || String(x._id)===String(id));
    if (idx===-1) return res.status(404).json({ error:'Not found' });
    demoDiscounts[idx] = { ...demoDiscounts[idx], ...body };
    return res.json({ success:true, item: demoDiscounts[idx] });
  } catch (err){ console.error(err); res.status(500).json({ error:'Failed to update' }); }
});

// Delete a discount
router.delete('/api/discounts/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (useDB()){
      await Discount.deleteOne({ _id: id });
      return res.json({ success:true });
    }
    const idx = demoDiscounts.findIndex(x=>String(x.id)===String(id) || String(x._id)===String(id));
    if (idx!==-1) demoDiscounts.splice(idx,1);
    return res.json({ success:true });
  } catch (err){ console.error(err); res.status(500).json({ error:'Failed to delete' }); }
});

// POST create discount
router.post('/api/discounts', async (req, res) => {
  try {
    const body = req.body || {};

    // If discountedPrice is missing but discount% and originalPrice are provided, compute it
    if ((body.discountedPrice === undefined || body.discountedPrice === null) && body.discount !== undefined && body.originalPrice !== undefined){
      body.discountedPrice = Math.round((Number(body.originalPrice) * (100 - Number(body.discount))) / 100);
    }

    const required = ['title','originalPrice','discountedPrice','expiryDate'];
    for (const f of required) if (!body[f]) return res.status(400).json({ error: `Missing ${f}` });

    // Ensure sellerId exists for demo flows
    if (!body.sellerId) body.sellerId = body.sellerId || (body.sellerName?String(body.sellerName).toLowerCase().replace(/[^a-z0-9]+/g,'-'):'demo-seller');

    if (useDB()){
      const d = new Discount({
        sellerId: body.sellerId,
        sellerName: body.sellerName,
        sellerType: body.sellerType || 'shopkeeper',
        title: body.title,
        description: body.description,
        category: body.category,
        image: body.image,
        originalPrice: body.originalPrice,
        discountedPrice: body.discountedPrice,
        quantity: body.quantity || 1,
        expiryDate: new Date(body.expiryDate),
        pickupLocation: body.pickupLocation,
        lat: body.lat,
        lon: body.lon,
        tags: body.tags || []
      });
      await d.save();
      return res.json({ success:true, listing: d });
    }

    const id = String(Date.now());
    const listing = { _id: id, id, ...body, createdAt: new Date().toISOString() };
    demoDiscounts.unshift(listing);
    return res.json({ success:true, listing });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Failed to create discount' }); }
});

// Reserve discount
router.post('/api/discounts/:id/reserve', async (req, res) => {
  try {
    const id = req.params.id;
    const qty = parseInt((req.body && req.body.quantity) || 1, 10);
    if (useDB()){
      const item = await Discount.findOne({ _id: id });
      if (!item) return res.status(404).json({ error: 'Not found' });
      if (item.quantity < qty) return res.status(400).json({ error: 'Insufficient quantity' });
      item.quantity -= qty;
      await item.save();
      return res.json({ success:true, reserved:{ id:item._id, quantity: qty } });
    }
    const idx = demoDiscounts.findIndex(d=>String(d.id)===String(id));
    if (idx===-1) return res.status(404).json({ error:'Not found' });
    if (demoDiscounts[idx].quantity < qty) return res.status(400).json({ error:'Insufficient quantity' });
    demoDiscounts[idx].quantity -= qty;
    return res.json({ success:true, reserved: { id: demoDiscounts[idx].id, quantity: qty } });
  } catch (err){ console.error(err); res.status(500).json({ error: 'Failed to reserve' }); }
});

// Rescues (leftover food)
router.get('/api/rescues', async (req, res) => {
  try {
    if (useDB()){
      const items = await Rescue.find({ status: 'available' }).sort({ createdAt: -1 }).limit(200).lean();
      return res.json(items);
    }
    return res.json(demoRescues);
  } catch (err){ console.error(err); res.status(500).json({ error: 'Failed' }); }
});

router.post('/api/rescues', async (req, res) => {
  try {
    const body = req.body || {};
    const required = ['title','pickupTime'];
    for (const f of required) if (!body[f]) return res.status(400).json({ error: `Missing ${f}` });

    if (useDB()){
      const r = new Rescue({
        restaurantId: body.restaurantId,
        restaurantName: body.restaurantName,
        title: body.title,
        image: body.image,
        quantity: body.quantity || 1,
        freshness: body.freshness || 'warm',
        pickupTime: new Date(body.pickupTime),
        price: body.price || 0,
        servings: body.servings || 1,
        location: body.location || {}
      });
      await r.save();
      return res.json({ success:true, rescue: r });
    }

    const id = Date.now();
    const rescue = { id, ...body, status:'available', createdAt: new Date().toISOString() };
    demoRescues.unshift(rescue);
    return res.json({ success:true, rescue });
  } catch (err){ console.error(err); res.status(500).json({ error: 'Failed to create rescue' }); }
});

// Donate rescue to NGO (simple notification stub)
router.post('/api/rescues/:id/donate', async (req, res) => {
  try {
    const id = req.params.id;
    const ngoId = req.body.ngoId;
    // mark donated in DB/in-memory
    if (useDB()){
      const r = await Rescue.findOne({ _id: id });
      if (!r) return res.status(404).json({ error:'Not found' });
      r.status = 'donated'; await r.save();
    } else {
      const idx = demoRescues.findIndex(x=>String(x.id)===String(id)); if (idx!==-1) demoRescues[idx].status = 'donated';
    }
    console.log(`Notify NGO ${ngoId} about rescue ${id}`);
    return res.json({ success:true, message: 'NGO notified (demo)' });
  } catch (err){ console.error(err); res.status(500).json({ error:'Failed to donate' }); }
});

module.exports = router;
