// index.js

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes'); // Import auth routes
const { generateAI } = require('./controllers/aiController');


const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('Smart Task Manager API'));
app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes); // Add auth routes
app.post('/generate', generateAI);


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));