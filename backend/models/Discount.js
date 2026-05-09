const mongoose = require('mongoose');

const DiscountSchema = new mongoose.Schema({
  sellerId: { type: String },
  sellerType: { type: String, enum: ['shopkeeper','wholesaler','supermarket','vendor'], default: 'shopkeeper' },
  sellerName: { type: String },
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String, default: 'grocery' },
  image: { type: String }, // URL or base64
  originalPrice: { type: Number, required: true },
  discountedPrice: { type: Number, required: true },
  quantity: { type: Number, default: 1 },
  expiryDate: { type: Date, required: true },
  pickupLocation: { type: String },
  lat: { type: Number },
  lon: { type: Number },
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Discount', DiscountSchema);
