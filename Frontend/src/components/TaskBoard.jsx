import React, { useState } from 'react';
import { Calendar, Trash2, Edit2, ChevronLeft, ChevronRight } from 'lucide-react';

const TaskBoard = ({ tasks, onUpdateStatus, onEditTask, onDeleteTask }) => {
  const columns = [
    { id: 'Pending', name: 'Pending', dotClass: 'pending' },
    { id: 'In Progress', name: 'In Progress', dotClass: 'in-progress' },
    { id: 'Completed', name: 'Completed', dotClass: 'completed' }
  ];

  const [draggedOverCol, setDraggedOverCol] = useState(null);

  // Filter tasks based on column status
  const getTasksByStatus = (status) => {
    return tasks.filter(t => t.status === status);
  };

  // Drag and Drop handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    setDraggedOverCol(colId);
  };

  const handleDragLeave = () => {
    setDraggedOverCol(null);
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDraggedOverCol(null);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onUpdateStatus(taskId, targetStatus);
    }
  };

  // Quick move buttons click handlers
  const handleMoveLeft = (task) => {
    if (task.status === 'Completed') {
      onUpdateStatus(task._id, 'In Progress');
    } else if (task.status === 'In Progress') {
      onUpdateStatus(task._id, 'Pending');
    }
  };

  const handleMoveRight = (task) => {
    if (task.status === 'Pending') {
      onUpdateStatus(task._id, 'In Progress');
    } else if (task.status === 'In Progress') {
      onUpdateStatus(task._id, 'Completed');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div className="board-view" style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, animation: 'fadeIn 0.4s ease' }}>
      
      {/* Board Columns Grid */}
      <div className="board-container">
        {columns.map(column => {
          const colTasks = getTasksByStatus(column.id);
          const isOver = draggedOverCol === column.id;
          
          return (
            <div
              key={column.id}
              className={`board-column ${isOver ? 'column-drag-over' : ''}`}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, column.id)}
              style={{
                backgroundColor: isOver ? 'rgba(99, 102, 241, 0.03)' : '',
                borderColor: isOver ? 'var(--color-primary)' : ''
              }}
            >
              {/* Column Header */}
              <div className="column-header">
                <div className="column-title-wrapper">
                  <span className={`column-dot ${column.dotClass}`} />
                  <h3>{column.name}</h3>
                </div>
                <span className="column-count">{colTasks.length}</span>
              </div>

              {/* Tasks List within the Column */}
              <div className="board-tasks-list">
                {colTasks.length === 0 ? (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexGrow: 1,
                    minHeight: '120px',
                    color: 'var(--text-muted)',
                    fontSize: '13px',
                    textAlign: 'center',
                    border: '1px dashed rgba(255,255,255,0.03)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px'
                  }}>
                    Drag tasks here
                  </div>
                ) : (
                  colTasks.map(task => (
                    <div
                      key={task._id}
                      className="board-task-card"
                      draggable
                      onDragStart={(e) => handleDragStart(e, task._id)}
                    >
                      {/* Card Title & Priority */}
                      <div className="board-card-header">
                        <h4>{task.title}</h4>
                        <span className={`pill pill-priority ${task.priority.toLowerCase()}`} style={{ fontSize: '9px', padding: '2px 6px' }}>
                          {task.priority[0]}
                        </span>
                      </div>

                      {/* Card Description */}
                      {task.description && (
                        <p className="board-card-desc" title={task.description}>
                          {task.description}
                        </p>
                      )}

                      {/* Card Footer */}
                      <div className="board-card-footer">
                        {/* Due Date Indicator */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {task.dueDate && (
                            <>
                              <Calendar size={11} />
                              <span>{formatDate(task.dueDate)}</span>
                            </>
                          )}
                        </div>

                        {/* Navigation / Edit / Delete Actions */}
                        <div className="board-card-actions">
                          {column.id !== 'Pending' && (
                            <button
                              className="board-action-btn"
                              onClick={() => handleMoveLeft(task)}
                              title="Move back"
                              aria-label="Move task back"
                            >
                              <ChevronLeft size={13} />
                            </button>
                          )}
                          
                          <button
                            className="board-action-btn"
                            onClick={() => onEditTask(task)}
                            title="Edit"
                            aria-label="Edit task"
                          >
                            <Edit2 size={12} />
                          </button>

                          <button
                            className="board-action-btn"
                            onClick={() => onDeleteTask(task._id)}
                            title="Delete"
                            style={{ hoverColor: 'var(--priority-high)' }}
                            aria-label="Delete task"
                          >
                            <Trash2 size={12} />
                          </button>

                          {column.id !== 'Completed' && (
                            <button
                              className="board-action-btn"
                              onClick={() => handleMoveRight(task)}
                              title="Move forward"
                              aria-label="Move task forward"
                            >
                              <ChevronRight size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TaskBoard;
