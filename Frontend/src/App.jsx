import React, { useState, useEffect } from 'react';
import { Plus, LayoutDashboard, ListTodo, Kanban, Server, RefreshCw } from 'lucide-react';
import { taskApi } from './services/api';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import TaskBoard from './components/TaskBoard';
import TaskModal from './components/TaskModal';

const App = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    pending: 0,
    highPriority: 0,
    completionRate: 0
  });
  const [dbStatus, setDbStatus] = useState('checking');
  const [loading, setLoading] = useState(true);
  
  // Filtering states
  const [filters, setFilters] = useState({
    search: '',
    status: 'All',
    priority: 'All',
    category: 'All'
  });

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Health check to determine DB status
  const checkDbStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/health');
      if (response.ok) {
        const data = await response.json();
        setDbStatus(data.database); // 'mongodb' or 'in-memory (fallback)'
      } else {
        setDbStatus('fallback');
      }
    } catch (e) {
      setDbStatus('fallback');
    }
  };

  // Fetch all tasks and stats from backend
  const loadData = async () => {
    setLoading(true);
    try {
      await checkDbStatus();
      
      // Load current tasks applying active search/filters
      const tasksData = await taskApi.getTasks(filters);
      setTasks(tasksData);

      // Load analytics summary metrics
      const statsData = await taskApi.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading task manager data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Re-load tasks whenever filters change
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadData();
    }, 100); // Small debounce for typing in search
    return () => clearTimeout(delayDebounceFn);
  }, [filters]);

  // Handle views changes and update page SEO metadata dynamically
  useEffect(() => {
    let title = 'Task Manager';
    let description = 'Manage your project work efficiently using TaskSphere.';

    switch (currentView) {
      case 'dashboard':
        title = 'Dashboard | TaskSphere - Premium Task Management';
        description = 'Track your tasks visually with radial completion rates, statistics, and upcoming urgent items.';
        break;
      case 'list':
        title = 'My Tasks | TaskSphere - Search and Filters';
        description = 'View, search, filter, and sort tasks inside a clean list view. Perform inline operations easily.';
        break;
      case 'board':
        title = 'Kanban Board | TaskSphere - Agile Development';
        description = 'Manage project stages by dragging tasks across Pending, In Progress, and Completed columns.';
        break;
      default:
        break;
    }

    // Set page title tag
    document.title = title;

    // Set meta description tag
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);
  }, [currentView]);

  // Create or Update task handler
  const handleSaveTask = async (taskData) => {
    try {
      if (editingTask) {
        await taskApi.updateTask(editingTask._id, taskData);
      } else {
        await taskApi.createTask(taskData);
      }
      setIsModalOpen(false);
      setEditingTask(null);
      loadData();
    } catch (error) {
      alert(error.message || 'Error saving task');
    }
  };

  // Delete task handler
  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskApi.deleteTask(id);
        loadData();
      } catch (error) {
        alert('Failed to delete task');
      }
    }
  };

  // Quick Inline Status toggle (Checkbox in list)
  const handleToggleStatus = async (task) => {
    try {
      const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
      await taskApi.updateTask(task._id, { ...task, status: nextStatus });
      loadData();
    } catch (error) {
      console.error('Error toggling task status:', error);
    }
  };

  // Kanban update status via drag & drop or click buttons
  const handleUpdateStatus = async (id, nextStatus) => {
    try {
      const task = tasks.find(t => t._id === id);
      if (task) {
        await taskApi.updateTask(id, { ...task, status: nextStatus });
        loadData();
      }
    } catch (error) {
      console.error('Error updating board task status:', error);
    }
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleAddTaskClick = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  return (
    <div className="app-container">
      {/* Sidebar Section */}
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
      />

      {/* Main Panel Content */}
      <main className="main-content">
        {/* Main Header (contains single H1 per view for SEO hierarchy) */}
        <header className="main-header">
          <div className="header-title">
            {currentView === 'dashboard' && (
              <>
                <h1 id="view-title-dashboard">Workspace Dashboard</h1>
                <p>Welcome back! Here is an overview of your productivity today.</p>
              </>
            )}
            {currentView === 'list' && (
              <>
                <h1 id="view-title-list">Tasks Directory</h1>
                <p>Add, filter, and organize your project requirements in one central list.</p>
              </>
            )}
            {currentView === 'board' && (
              <>
                <h1 id="view-title-board">Agile Kanban Board</h1>
                <p>Track your work visually. Drag and drop cards to change task status.</p>
              </>
            )}
          </div>

          <div className="header-actions">
            {/* Sync Refresh Button */}
            <button 
              id="refresh-btn"
              className="btn btn-secondary" 
              onClick={loadData}
              title="Sync Tasks"
              aria-label="Refresh and synchronize database tasks"
            >
              <RefreshCw size={16} className={loading ? 'spinner' : ''} style={{ animation: loading ? 'spin 1s infinite linear' : 'none' }} />
              Sync
            </button>

            {/* Create Task Button */}
            <button 
              id="create-task-trigger"
              className="btn btn-primary"
              onClick={handleAddTaskClick}
              title="Add a new task"
            >
              <Plus size={16} />
              Add Task
            </button>
          </div>
        </header>

        {/* Content Views */}
        {loading && tasks.length === 0 ? (
          <div className="loading-container">
            <div className="spinner" />
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Loading task workspace...</p>
          </div>
        ) : (
          <>
            {currentView === 'dashboard' && (
              <Dashboard 
                stats={stats} 
                tasks={tasks} 
                onEditTask={handleEditClick} 
                onAddTaskClick={handleAddTaskClick}
              />
            )}

            {currentView === 'list' && (
              <TaskList 
                tasks={tasks}
                filters={filters}
                setFilters={setFilters}
                onEditTask={handleEditClick}
                onDeleteTask={handleDeleteTask}
                onToggleStatus={handleToggleStatus}
              />
            )}

            {currentView === 'board' && (
              <TaskBoard 
                tasks={tasks}
                onUpdateStatus={handleUpdateStatus}
                onEditTask={handleEditClick}
                onDeleteTask={handleDeleteTask}
              />
            )}
          </>
        )}
      </main>

      {/* Task Creation & Editing Modal Overlay */}
      <TaskModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        task={editingTask}
      />
    </div>
  );
};

export default App;
