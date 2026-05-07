const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO' },
  items: [{ name: String, quantity: Number, expiresAt: Date }],
  pickupRequested: { type: Boolean, default: false },
  status: { type: String, enum: ['pending','scheduled','collected','delivered','cancelled'], default: 'pending' },
  marketplaceListingId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Donation', DonationSchema);
