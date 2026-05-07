const mongoose = require('mongoose');

const NGOSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String },
  lat: { type: Number },
  lon: { type: Number },
  phone: { type: String },
  email: { type: String },
  website: { type: String },
  capacityEstimate: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('NGO', NGOSchema);
