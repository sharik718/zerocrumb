const mongoose = require('mongoose');

const VerificationSchema = new mongoose.Schema({
  barcode: { type: String },
  productData: { type: mongoose.Schema.Types.Mixed },
  expiryDate: { type: Date },
  qualityChecks: {
    packagingIntact: { type: Boolean, default: false },
    smellOk: { type: Boolean, default: false },
    textureOk: { type: Boolean, default: false },
    notes: { type: String }
  },
  verifiedBy: {
    name: { type: String },
    email: { type: String }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Verification', VerificationSchema);
