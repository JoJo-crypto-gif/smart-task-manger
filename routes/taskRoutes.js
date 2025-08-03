// routes/taskRoutes.js

const express = require('express');
const router = express.Router();
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const protect = require('../middleware/authMiddleware'); // Import the protect middleware

// Routes - Now protected!
router.get('/', protect, getTasks);         // Only authenticated users can get tasks
router.post('/', protect, createTask);       // Only authenticated users can create tasks
router.put('/:id', protect, updateTask);     // Only authenticated users can update tasks
router.delete('/:id', protect, deleteTask);  // Only authenticated users can delete tasks

module.exports = router;