const express = require('express');
const User = require('../models/User');

const router = express.Router();

// GET user points
router.get('/:clerkId/points', async (req, res) => {
  try {
    const user = await User.findOne({ clerkId: req.params.clerkId });
    
    if (!user) {
      // If user doesn't exist, create a new user with 0 points
      const newUser = new User({
        clerkId: req.params.clerkId,
        points: 0
      });
      
      await newUser.save();
      return res.json({ points: 0 });
    }
    
    res.json({ points: user.points });
  } catch (error) {
    console.error('Error fetching user points:', error);
    res.status(500).json({ message: 'Server error while fetching user points' });
  }
});

module.exports = router;