const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  wasteType: { type: String, required: true },
  image: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String },
  scrapSize: { 
    type: String, 
    enum: ['Small', 'Medium', 'Large'], 
    default: 'Medium' 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'Accepted', 'Completed', 'Rejected'],
    default: 'Pending'  // Explicitly set default to Pending
  },
  pointsAwarded: { type: Number, default: 0 },
  userId: { type: String, required: true },
  assignedWorker: { type: String },
  rejectionReason: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Complaint', complaintSchema);
