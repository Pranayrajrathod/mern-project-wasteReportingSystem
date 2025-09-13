const mongoose = require('mongoose');

const redemptionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  itemId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'RewardItem', 
    required: true 
  },
  pointsSpent: { type: Number, required: true },
  redeemedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Redemption', redemptionSchema);