// utils/gemini.js
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Function to generate sub-tasks
async function generateSubTasks(prompt) {
  try {
    // Change 'gemini-pro' to 'gemini-1.5-flash-latest' or 'gemini-1.5-pro-latest'
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" }); 
    const result = await model.generateContent([prompt]); // Important: input as an array
    const response = await result.response;
    const text = response.text();

    return text;
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error(error.message);
  }
}

module.exports = { generateSubTasks };