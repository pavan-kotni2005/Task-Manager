import mongoose from 'mongoose';

// Definition of standard Mongoose Schema for MongoDB
const taskSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true 
  },
  description: { 
    type: String,
    trim: true 
  },
  status: { 
    type: String, 
    enum: ['Pending', 'In Progress', 'Completed'], 
    default: 'Pending' 
  },
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High'], 
    default: 'Medium' 
  },
  dueDate: { 
    type: Date 
  },
  category: { 
    type: String, 
    default: 'General',
    trim: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

const MongooseTask = mongoose.model('Task', taskSchema);

// In-Memory Database Store for Graceful Fallback
let memoryTasks = [
  {
    _id: "mem_1",
    title: "Complete Task Manager Project",
    description: "Implement a full stack task manager using the MERN stack with modern dark-theme dashboard UI.",
    status: "In Progress",
    priority: "High",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
    category: "Development",
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    _id: "mem_2",
    title: "Integrate Database Fallback",
    description: "Write an automatic system to switch to in-memory database if MongoDB connection fails so app runs instantly.",
    status: "Completed",
    priority: "High",
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // yesterday
    category: "Backend",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    _id: "mem_3",
    title: "Design Responsive Sidebar",
    description: "Create a navigation panel that supports fluid layout toggles for mobile viewports.",
    status: "Completed",
    priority: "Medium",
    dueDate: new Date(Date.now()).toISOString().split('T')[0], // today
    category: "Design",
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    _id: "mem_4",
    title: "Optimize Search & Filtering",
    description: "Develop server-side or frontend filtering options for title searches, categories, priority, and completion status.",
    status: "Pending",
    priority: "Low",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], // 5 days from now
    category: "SEO",
    createdAt: new Date().toISOString()
  }
];

// Unified wrapper to support both MongoDB and In-Memory operations
export const Task = {
  find: async (queryObj = {}) => {
    if (!global.useMemoryDb) {
      let mongoQuery = {};
      
      if (queryObj.search) {
        mongoQuery.$or = [
          { title: { $regex: queryObj.search, $options: 'i' } },
          { description: { $regex: queryObj.search, $options: 'i' } }
        ];
      }
      if (queryObj.status) {
        mongoQuery.status = queryObj.status;
      }
      if (queryObj.priority) {
        mongoQuery.priority = queryObj.priority;
      }
      if (queryObj.category) {
        mongoQuery.category = { $regex: `^${queryObj.category}$`, $options: 'i' };
      }
      
      return await MongooseTask.find(mongoQuery).sort({ createdAt: -1 });
    } else {
      let filtered = [...memoryTasks];
      
      if (queryObj.search) {
        const searchRegex = new RegExp(queryObj.search, 'i');
        filtered = filtered.filter(t => searchRegex.test(t.title) || searchRegex.test(t.description));
      }
      if (queryObj.status) {
        filtered = filtered.filter(t => t.status === queryObj.status);
      }
      if (queryObj.priority) {
        filtered = filtered.filter(t => t.priority === queryObj.priority);
      }
      if (queryObj.category) {
        filtered = filtered.filter(t => t.category.toLowerCase() === queryObj.category.toLowerCase());
      }
      
      return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },

  findById: async (id) => {
    if (!global.useMemoryDb) {
      return await MongooseTask.findById(id);
    } else {
      return memoryTasks.find(t => t._id === id) || null;
    }
  },

  create: async (taskData) => {
    if (!global.useMemoryDb) {
      const newTask = new MongooseTask(taskData);
      return await newTask.save();
    } else {
      const newTask = {
        _id: 'mem_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
        title: taskData.title,
        description: taskData.description || '',
        status: taskData.status || 'Pending',
        priority: taskData.priority || 'Medium',
        dueDate: taskData.dueDate || '',
        category: taskData.category || 'General',
        createdAt: new Date().toISOString()
      };
      memoryTasks.push(newTask);
      return newTask;
    }
  },

  findByIdAndUpdate: async (id, updateData) => {
    if (!global.useMemoryDb) {
      return await MongooseTask.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    } else {
      const idx = memoryTasks.findIndex(t => t._id === id);
      if (idx === -1) return null;
      
      memoryTasks[idx] = {
        ...memoryTasks[idx],
        ...updateData,
        _id: id // preserve original ID
      };
      return memoryTasks[idx];
    }
  },

  findByIdAndDelete: async (id) => {
    if (!global.useMemoryDb) {
      return await MongooseTask.findByIdAndDelete(id);
    } else {
      const idx = memoryTasks.findIndex(t => t._id === id);
      if (idx === -1) return null;
      
      const deleted = memoryTasks[idx];
      memoryTasks.splice(idx, 1);
      return deleted;
    }
  },

  getStats: async () => {
    if (!global.useMemoryDb) {
      const total = await MongooseTask.countDocuments();
      const completed = await MongooseTask.countDocuments({ status: 'Completed' });
      const inProgress = await MongooseTask.countDocuments({ status: 'In Progress' });
      const pending = await MongooseTask.countDocuments({ status: 'Pending' });
      const highPriority = await MongooseTask.countDocuments({ priority: 'High' });
      
      return { total, completed, inProgress, pending, highPriority };
    } else {
      const total = memoryTasks.length;
      const completed = memoryTasks.filter(t => t.status === 'Completed').length;
      const inProgress = memoryTasks.filter(t => t.status === 'In Progress').length;
      const pending = memoryTasks.filter(t => t.status === 'Pending').length;
      const highPriority = memoryTasks.filter(t => t.priority === 'High').length;
      
      return { total, completed, inProgress, pending, highPriority };
    }
  }
};
