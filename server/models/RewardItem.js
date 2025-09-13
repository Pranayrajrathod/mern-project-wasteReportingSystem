const mongoose = require('mongoose');

const rewardItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  available: { type: Boolean, default: true }
});

module.exports = mongoose.model('RewardItem', rewardItemSchema);