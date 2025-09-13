const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const complaintsRoutes = require('./routes/complaints');
const usersRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/complaints', complaintsRoutes);
app.use('/api/users', usersRoutes);

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/scrapfree', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
