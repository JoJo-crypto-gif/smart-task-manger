// controllers/taskController.js

const supabase = require('../utils/supabase');

// @desc    Get all tasks for the authenticated user
exports.getTasks = async (req, res) => {
  // Get the user ID from the request object (populated by the 'protect' middleware)
  const userId = req.user.id; 

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId) // Filter tasks by the authenticated user's ID
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json(data);
};

// @desc    Create a task for the authenticated user
exports.createTask = async (req, res) => {
  const { title, description } = req.body;
  const userId = req.user.id; // Get user ID from middleware

  if (!title) { // Added basic validation
    return res.status(400).json({ error: 'Title is required for a new task.' });
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert([{ title, description, status: 'pending', user_id: userId }]) // Add user_id
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data[0]);
};

// @desc    Update a task status or content for the authenticated user
exports.updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  const userId = req.user.id; // Get user ID from middleware

  // Ensure task belongs to the authenticated user before updating
  const { data: existingTask, error: fetchError } = await supabase
    .from('tasks')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId) // Important: Only allow update if task belongs to this user
    .single();

  if (fetchError || !existingTask) {
    return res.status(404).json({ error: 'Task not found or you do not have permission to update this task.' });
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({ title, description, status })
    .eq('id', id)
    .eq('user_id', userId) // Again, ensure user can only update their own tasks
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json(data[0]);
};

// @desc    Delete a task for the authenticated user
exports.deleteTask = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id; // Get user ID from middleware

  // Ensure task belongs to the authenticated user before deleting
  const { data: existingTask, error: fetchError } = await supabase
    .from('tasks')
    .select('id')
    .eq('id', id)
    .eq('user_id', userId) // Important: Only allow delete if task belongs to this user
    .single();

  if (fetchError || !existingTask) {
    return res.status(404).json({ error: 'Task not found or you do not have permission to delete this task.' });
  }

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)
    .eq('user_id', userId); // Again, ensure user can only delete their own tasks

  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send(); // 204 No Content for successful deletion
};