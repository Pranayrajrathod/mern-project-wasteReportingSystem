const express = require('express');
const multer = require('multer');
const Complaint = require('../models/Complaint');
const User = require('../models/User');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// POST a new complaint
router.post('/', upload.single('image'), async (req, res) => {
  const { wasteType, location, description, userId, scrapSize } = req.body;

  try {
    const complaint = new Complaint({
      wasteType,
      image: req.file.path,
      location,
      description,
      userId,
      scrapSize: scrapSize || 'Medium',
      status: 'Pending'  // Explicitly set status to Pending
    });

    await complaint.save();
    console.log(`New complaint created with ID: ${complaint._id}, status: Pending`);
    res.status(201).json(complaint);
  } catch (error) {
    console.error('Error saving complaint:', error);
    res.status(500).json({ message: 'Server error while saving complaint' });
  }
});

// GET all complaints
router.get('/', async (req, res) => {
  try {
    // Set cache control headers to prevent caching
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    console.log(`Fetched ${complaints.length} complaints`);
    res.json(complaints);
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
});

// GET a specific complaint
router.get('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json(complaint);
  } catch (error) {
    console.error('Error fetching complaint:', error);
    res.status(500).json({ message: 'Server error while fetching complaint' });
  }
});

// UPDATE complaint status
router.patch('/:id/status', async (req, res) => {
  const { status, workerId, rejectionReason } = req.body;
  
  try {
    console.log(`Updating complaint ${req.params.id} to status: ${status}, worker: ${workerId || 'none'}`);
    
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      console.log(`Complaint ${req.params.id} not found`);
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    // Update complaint status
    complaint.status = status;
    
    // Assign worker if provided
    if (workerId) {
      complaint.assignedWorker = workerId;
      console.log(`Assigned worker ${workerId} to complaint ${complaint._id}`);
    }
    
    // Add rejection reason if provided
    if (rejectionReason) {
      complaint.rejectionReason = rejectionReason;
      console.log(`Added rejection reason to complaint ${complaint._id}: ${rejectionReason}`);
    }
    
    // Award points if the complaint is completed
    if (status === 'Completed' && complaint.pointsAwarded === 0) {
      // Determine points based on waste type and scrap size
      let pointsToAward = 0;
      
      // Base points by waste type
      switch (complaint.wasteType) {
        case 'Plastic':
          pointsToAward = 10;
          break;
        case 'Metal':
          pointsToAward = 15;
          break;
        case 'Glass':
          pointsToAward = 12;
          break;
        case 'Paper':
          pointsToAward = 8;
          break;
        case 'Electronic':
          pointsToAward = 20;
          break;
        default:
          pointsToAward = 10;
      }
      
      // Adjust points based on scrap size
      switch (complaint.scrapSize) {
        case 'Small':
          // No adjustment for small
          break;
        case 'Medium':
          pointsToAward *= 1.5;
          break;
        case 'Large':
          pointsToAward *= 2;
          break;
        default:
          // No adjustment if size is not specified
      }
      
      // Round to nearest integer
      pointsToAward = Math.round(pointsToAward);
      
      // Update the complaint with awarded points
      complaint.pointsAwarded = pointsToAward;
      console.log(`Awarded ${pointsToAward} points for complaint ${complaint._id}`);
    }
    
    await complaint.save();
    res.json(complaint);
    
  } catch (error) {
    console.error('Error updating complaint status:', error);
    res.status(500).json({ message: 'Server error while updating complaint status' });
  }
});

// DELETE a complaint
router.delete('/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    console.error('Error deleting complaint:', error);
    res.status(500).json({ message: 'Server error while deleting complaint' });
  }
});

module.exports = router;
