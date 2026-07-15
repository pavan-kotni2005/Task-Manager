import React from 'react';
import { ClipboardList, CheckCircle2, Clock, AlertTriangle, PlayCircle, Plus } from 'lucide-react';

const Dashboard = ({ stats, tasks, onEditTask, onAddTaskClick }) => {
  // Get upcoming urgent tasks (due in <= 3 days, or overdue)
  const getUrgentTasks = () => {
    if (!tasks || tasks.length === 0) return [];
    
    return tasks
      .filter(task => task.status !== 'Completed' && task.dueDate)
      .filter(task => {
        const dueTime = new Date(task.dueDate).getTime();
        const nowTime = new Date().setHours(0, 0, 0, 0);
        const diffDays = (dueTime - nowTime) / (1000 * 60 * 60 * 24);
        return diffDays <= 3; // due in 3 days or overdue
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 4);
  };

  const urgentTasks = getUrgentTasks();

  // Progress SVG calculations
  const radius = 60;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - ((stats.completionRate || 0) / 100) * circumference;

  return (
    <div className="dashboard-view" style={{ animation: 'fadeIn 0.4s ease' }}>
      {/* Metrics Row */}
      <div className="stats-grid">
        <div className="stat-card" id="stat-total">
          <div className="stat-info">
            <h3>Total Tasks</h3>
            <div className="stat-value">{stats.total || 0}</div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}>
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="stat-card" id="stat-completed">
          <div className="stat-info">
            <h3>Completed</h3>
            <div className="stat-value">{stats.completed || 0}</div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-completed-bg)', color: 'var(--color-completed)' }}>
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="stat-card" id="stat-progress">
          <div className="stat-info">
            <h3>In Progress</h3>
            <div className="stat-value">{stats.inProgress || 0}</div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-progress-bg)', color: 'var(--color-progress)' }}>
            <PlayCircle size={22} />
          </div>
        </div>

        <div className="stat-card" id="stat-pending">
          <div className="stat-info">
            <h3>Pending</h3>
            <div className="stat-value">{stats.pending || 0}</div>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'var(--color-pending-bg)', color: 'var(--color-pending)' }}>
            <Clock size={22} />
          </div>
        </div>
      </div>

      {/* Main Grid: Insights & Urgency */}
      <div className="dashboard-insights">
        {/* Insight circular progress */}
        <div className="insight-panel">
          <h2>Task Analytics</h2>
          <div className="progress-ring-container">
            <div className="progress-relative-wrapper">
              <svg
                height={radius * 2}
                width={radius * 2}
                className="progress-ring-svg"
              >
                <circle
                  className="progress-ring-circle-bg"
                  strokeWidth={stroke}
                  r={normalizedRadius}
                  cx={radius}
                  cy={radius}
                />
                <circle
                  className="progress-ring-circle"
                  strokeWidth={stroke}
                  strokeDasharray={circumference + ' ' + circumference}
                  style={{ strokeDashoffset }}
                  r={normalizedRadius}
                  cx={radius}
                  cy={radius}
                />
              </svg>
              <div className="progress-ring-text">
                <span className="progress-ring-number">{stats.completionRate || 0}%</span>
                <span className="progress-ring-label">Done</span>
              </div>
            </div>
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.5' }}>
                You have completed <strong>{stats.completed || 0}</strong> out of <strong>{stats.total || 0}</strong> tasks. 
                Keep it up!
              </p>
            </div>
          </div>
        </div>

        {/* Urgent Tasks */}
        <div className="insight-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ marginBottom: 0 }}>
              <AlertTriangle size={18} style={{ color: 'var(--priority-high)' }} />
              Urgent Attention
            </h2>
            {urgentTasks.length > 0 && (
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', backgroundColor: 'var(--priority-high-bg)', padding: '2px 8px', borderRadius: '12px', color: 'var(--priority-high)', fontWeight: '600' }}>
                {urgentTasks.length} Urgent Task{urgentTasks.length > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {urgentTasks.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 16px', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
              <CheckCircle2 size={32} className="empty-icon" style={{ color: 'var(--color-completed)' }} />
              <h3>All caught up!</h3>
              <p style={{ fontSize: '13px', marginTop: '4px' }}>No pending tasks are due in the next 3 days.</p>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '8px 16px', fontSize: '12px', marginTop: '12px' }}
                onClick={onAddTaskClick}
              >
                <Plus size={14} /> Add New Task
              </button>
            </div>
          ) : (
            <div className="urgent-list">
              {urgentTasks.map(task => {
                const isOverdue = new Date(task.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);
                return (
                  <div 
                    key={task._id} 
                    className="urgent-item"
                    onClick={() => onEditTask(task)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="urgent-info">
                      <h4>{task.title}</h4>
                      <span>
                        <Clock size={12} />
                        {isOverdue ? 'Overdue: ' : 'Due: '}
                        {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div 
                      className={`urgent-badge ${task.priority.toLowerCase() === 'high' ? 'pill-priority high' : task.priority.toLowerCase() === 'medium' ? 'pill-priority medium' : 'pill-priority low'}`}
                    >
                      {task.priority}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
