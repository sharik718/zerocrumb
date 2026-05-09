const mongoose = require('mongoose');

const RescueSchema = new mongoose.Schema({
  restaurantId: { type: String },
  restaurantName: { type: String },
  title: { type: String, required: true },
  image: { type: String },
  quantity: { type: Number, default: 1 },
  freshness: { type: String, enum: ['hot','warm','cold','packed'], default: 'warm' },
  pickupTime: { type: Date, required: true },
  price: { type: Number, default: 0 },
  servings: { type: Number, default: 1 },
  location: { address: String, lat: Number, lon: Number },
  status: { type: String, enum: ['available','reserved','donated','expired'], default: 'available' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rescue', RescueSchema);
