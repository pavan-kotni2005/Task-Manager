import React from 'react';
import { LayoutDashboard, ListTodo, Kanban } from 'lucide-react';

const Sidebar = ({ currentView, setCurrentView }) => {
  return (
    <aside className="sidebar">
      <div className="logo-container">
        <ListTodo className="logo-icon" size={28} />
        <span className="logo-text">TaskSphere</span>
      </div>

      <nav className="sidebar-nav">
        <div
          id="nav-dashboard"
          className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
          onClick={() => setCurrentView('dashboard')}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </div>

        <div
          id="nav-list"
          className={`nav-item ${currentView === 'list' ? 'active' : ''}`}
          onClick={() => setCurrentView('list')}
        >
          <ListTodo size={20} />
          <span>Task List</span>
        </div>

        <div
          id="nav-board"
          className={`nav-item ${currentView === 'board' ? 'active' : ''}`}
          onClick={() => setCurrentView('board')}
        >
          <Kanban size={20} />
          <span>Kanban Board</span>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
