const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { connectDB } = require('./config/db');

const healthRoutes = require('./routes/health.routes');
const elementsRoutes = require('./routes/elements.routes');
const thumbnailRoutes = require('./routes/thumbnail.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/elements', elementsRoutes);
app.use('/api/save-thumbnail', thumbnailRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
