
import { useEffect, useState } from 'react';
import api from '../api/api';

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          api.get('/employees'),
          api.get('/projects'),
          api.get('/tasks')
        ]);

        if (!isMounted) return;

        if (results[0].status === 'fulfilled') {
          setEmployees(results[0].value.data);
        }

        if (results[1].status === 'fulfilled') {
          setProjects(results[1].value.data);
        }

        if (results[2].status === 'fulfilled') {
          setTasks(results[2].value.data);
        }

        if (results.some(result => result.status === 'rejected')) {
          setError('Some dashboard information could not be loaded.');
        }
      } catch {
        if (isMounted) {
          setError('Unable to load dashboard information.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalEmployees = employees.length;
  const totalProjects = projects.length;
  const totalTasks = tasks.length;

  const todoTasks = tasks.filter(
    task => task.status === 'To Do'
  ).length;

  const inProgressTasks = tasks.filter(
    task => task.status === 'In Progress'
  ).length;

  const completedTasks = tasks.filter(
    task => task.status === 'Completed'
  ).length;

  const completionPercentage = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  if (loading) {
    return (
      <div className="dashboard-page">
        <h2>Dashboard</h2>
        <p>Loading dashboard information...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Welcome to the Employee Task Management System!</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-warning mt-3">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="row g-3 mt-2">

        <div className="col-md-4">
          <div className="stat-card dashboard-stat">
            <div>
              <h6>Total Employees</h6>
              <h2>{totalEmployees}</h2>
              <small>Registered employees</small>
            </div>
            <div className="stat-icon employee-icon">E</div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stat-card dashboard-stat">
            <div>
              <h6>Total Projects</h6>
              <h2>{totalProjects}</h2>
              <small>Available projects</small>
            </div>
            <div className="stat-icon project-icon">P</div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stat-card dashboard-stat">
            <div>
              <h6>Total Tasks</h6>
              <h2>{totalTasks}</h2>
              <small>All assigned tasks</small>
            </div>
            <div className="stat-icon task-icon">T</div>
          </div>
        </div>

      </div>

      {/* Task Statistics */}
      <div className="dashboard-section">
        <h4>Task Status Overview</h4>

        <div className="row g-3 mt-1">

          <div className="col-md-4">
            <div className="status-card">
              <span className="status-dot todo-dot"></span>
              <div>
                <h6>To Do</h6>
                <h3>{todoTasks}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="status-card">
              <span className="status-dot progress-dot"></span>
              <div>
                <h6>In Progress</h6>
                <h3>{inProgressTasks}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="status-card">
              <span className="status-dot completed-dot"></span>
              <div>
                <h6>Completed</h6>
                <h3>{completedTasks}</h3>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Completion Progress */}
      <div className="dashboard-section">
        <div className="stat-card progress-card">
          <div className="progress-heading">
            <div>
              <h4>Task Completion Progress</h4>
              <p>Overall completed task percentage</p>
            </div>

            <h3>{completionPercentage}%</h3>
          </div>

          <div
            className="progress"
            role="progressbar"
            aria-label="Task completion"
            aria-valuenow={completionPercentage}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="progress-bar"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>

          <small>
            {completedTasks} out of {totalTasks} tasks completed
          </small>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;
