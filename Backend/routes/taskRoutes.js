import express from 'express';
import { Task } from '../models/Task.js';

const router = express.Router();

// GET /api/tasks/stats/summary - Retrieve task metrics and dashboard numbers
router.get('/stats/summary', async (req, res) => {
  try {
    const stats = await Task.getStats();
    
    // Add completion rate percentage
    const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
    
    res.json({
      ...stats,
      completionRate
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving task stats', error: error.message });
  }
});

// GET /api/tasks - Retrieve list of tasks with optional query filters
router.get('/', async (req, res) => {
  try {
    const { search, status, priority, category } = req.query;
    const tasks = await Task.find({ search, status, priority, category });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving tasks', error: error.message });
  }
});

// GET /api/tasks/:id - Retrieve single task details
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving task details', error: error.message });
  }
});

// POST /api/tasks - Create new task
router.post('/', async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, category } = req.body;
    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    
    const newTask = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      category
    });
    
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
});

// PUT /api/tasks/:id - Update existing task details
router.put('/:id', async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, category } = req.body;
    
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority, dueDate, category }
    );
    
    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
});

// DELETE /api/tasks/:id - Remove task from database
router.delete('/:id', async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task successfully deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
});

export default router;
