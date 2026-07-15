import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import taskRoutes from './routes/taskRoutes.js';

// Resolve __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment configuration
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Apply middleware
app.use(cors()); // Allow cross-origin requests from our React frontend
app.use(express.json()); // Parse JSON payloads

// Connect to Database (with in-memory fallback inside connectDB)
connectDB();

// API Routes
app.use('/api/tasks', taskRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    database: global.useMemoryDb ? 'in-memory (fallback)' : 'mongodb',
    timestamp: new Date()
  });
});

// Serve frontend static assets
const distPath = path.join(__dirname, '../Frontend/dist');
app.use(express.static(distPath));

// Catch-all route to serve Frontend index.html for client-side routing
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(distPath, 'index.html'));
  } else {
    res.status(404).json({ message: 'API route not found' });
  }
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`🚀 Task Manager API Server running on port ${PORT}`);
  if (global.useMemoryDb) {
    console.log(`⚠️  Warning: Running in memory storage mode. Restart server with active MongoDB to persist changes.`);
  }
});
