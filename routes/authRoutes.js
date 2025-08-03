// routes/authRoutes.js

const express = require('express');
const router = express.Router();
const { signup, login, logout, getMe } = require('../controllers/authController');
const protect = require('../middleware/authMiddleware'); // Import the protect middleware

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Protected routes
router.post('/logout', protect, logout); // You can protect logout too, though Supabase handles session invalidation.
router.get('/me', protect, getMe); // Get current user info

module.exports = router;