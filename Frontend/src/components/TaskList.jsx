import React from 'react';
import { Search, Calendar, Edit2, Trash2, Tag, AlertCircle } from 'lucide-react';

const TaskList = ({ tasks, filters, setFilters, onEditTask, onDeleteTask, onToggleStatus }) => {
  
  // Extract unique categories dynamically from the current task list
  const getUniqueCategories = () => {
    const cats = tasks.map(t => t.category).filter(Boolean);
    const unique = [...new Set(cats)];
    return ['All', ...unique];
  };

  const categories = getUniqueCategories();

  const handleSearchChange = (e) => {
    setFilters({ ...filters, search: e.target.value });
  };

  const handleStatusChange = (e) => {
    setFilters({ ...filters, status: e.target.value });
  };

  const handlePriorityChange = (e) => {
    setFilters({ ...filters, priority: e.target.value });
  };

  const handleCategoryChange = (e) => {
    setFilters({ ...filters, category: e.target.value });
  };

  // Check if task is overdue (if not completed and due date is past today)
  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'Completed') return false;
    const dueTime = new Date(dueDate).getTime();
    const today = new Date().setHours(0, 0, 0, 0);
    return dueTime < today;
  };

  // Format date readable
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="task-list-view" style={{ animation: 'fadeIn 0.4s ease' }}>
      
      {/* Controls Bar for Search and Filtering */}
      <div className="controls-bar">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks by title or description..."
            value={filters.search}
            onChange={handleSearchChange}
          />
        </div>

        <select 
          className="filter-select" 
          value={filters.status} 
          onChange={handleStatusChange}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <select 
          className="filter-select" 
          value={filters.priority} 
          onChange={handlePriorityChange}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>

        <select 
          className="filter-select" 
          value={filters.category} 
          onChange={handleCategoryChange}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {categories.filter(c => c !== 'All').map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Task List Cards Container */}
      {tasks.length === 0 ? (
        <div className="empty-state">
          <AlertCircle size={48} className="empty-icon" />
          <h3>No tasks found</h3>
          <p>Try refining your search keyword or change your filter values.</p>
        </div>
      ) : (
        <div className="tasks-list-container">
          {tasks.map(task => {
            const completed = task.status === 'Completed';
            const overdue = isOverdue(task.dueDate, task.status);
            
            return (
              <div key={task._id} className="task-card-list">
                <div className="task-main-info">
                  {/* Interactive Status toggle checkbox */}
                  <div 
                    className={`checkbox-custom ${completed ? 'completed' : ''}`}
                    onClick={() => onToggleStatus(task)}
                    title={completed ? "Mark as Pending" : "Mark as Completed"}
                  >
                    {completed && (
                      <svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1.5 5L4.5 8L10.5 1.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>

                  <div className="task-content-details">
                    <span className={`task-title ${completed ? 'completed' : ''}`}>
                      {task.title}
                    </span>
                    {task.description && (
                      <p className="task-desc" title={task.description}>
                        {task.description}
                      </p>
                    )}
                    
                    {/* Metadata badges row */}
                    <div className="task-meta-pills">
                      <span className={`pill pill-priority ${task.priority.toLowerCase()}`}>
                        {task.priority} Priority
                      </span>
                      {task.category && (
                        <span className="pill pill-category">
                          <Tag size={10} />
                          {task.category}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className={`pill pill-date ${overdue ? 'overdue' : ''}`}>
                          <Calendar size={10} />
                          {formatDate(task.dueDate)}
                          {overdue && ' (Overdue)'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Edit and delete actions */}
                <div className="task-actions">
                  <button 
                    className="action-btn"
                    onClick={() => onEditTask(task)}
                    title="Edit Task"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button 
                    className="action-btn delete-btn"
                    onClick={() => onDeleteTask(task._id)}
                    title="Delete Task"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TaskList;
