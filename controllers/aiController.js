//controllers/aiController.js

const { generateSubTasks } = require('../utils/gemini');

exports.generateAI = async (req, res) => {
  const { title, description } = req.body;

  if (!title && !description) {
    return res.status(400).json({ error: 'Title or description is required' });
  }

  const prompt = `Based on this task: "${title}". Description: "${description}", generate 3-5 sub-tasks to complete this.`;

  try {
    const aiText = await generateSubTasks(prompt);
    res.status(200).json({ suggestions: aiText });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
