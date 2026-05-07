const mongoose = require('mongoose');

const PickupSchema = new mongoose.Schema({
  donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation' },
  ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
  volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Volunteer' },
  donorLocation: { lat: Number, lon: Number },
  status: { type: String, enum: ['pending','volunteer_assigned','on_the_way','delivered','cancelled'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pickup', PickupSchema);
