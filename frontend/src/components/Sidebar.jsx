
import { NavLink } from 'react-router-dom';

function Sidebar() {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Employees', path: '/employees' },
    { name: 'Projects', path: '/projects' },
    { name: 'Tasks', path: '/tasks' },
    { name: 'Reports', path: '/reports' }
  ];

  return (
    <div className="sidebar">

      <h3 className="sidebar-title">TaskManager</h3>

      <p className="sidebar-subtitle">
        Management System
      </p>

      <nav className="sidebar-nav">

        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? 'nav-item active' : 'nav-item'
            }
          >
            {item.name}
          </NavLink>
        ))}

      </nav>

    </div>
  );
}

export default Sidebar;
