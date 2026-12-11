
import { NavLink } from 'react-router-dom';

function Sidebar() {
  return (
    <div className="sidebar">
      <h4 className="sidebar-title">
        TaskManager
      </h4>

      <p className="sidebar-subtitle">
        MANAGEMENT SYSTEM
      </p>

      <NavLink to="/dashboard" className="nav-item">
        Dashboard
      </NavLink>

      <NavLink to="/employees" className="nav-item">
        Employees
      </NavLink>

      <NavLink to="/projects" className="nav-item">
        Projects
      </NavLink>

      <NavLink to="/tasks" className="nav-item">
        Tasks
      </NavLink>

      <NavLink to="/reports" className="nav-item">
        Reports
      </NavLink>
    </div>
  );
}

export default Sidebar;
