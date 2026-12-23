
import { useEffect, useMemo, useState } from 'react';
import api from '../api/api';

function Reports() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError('');

        const [taskRes, employeeRes, projectRes] =
          await Promise.all([
            api.get('/tasks'),
            api.get('/employees'),
            api.get('/projects')
          ]);

        setTasks(taskRes.data);
        setEmployees(employeeRes.data);
        setProjects(projectRes.data);

      } catch (err) {
        console.error('Report fetch error:', err);
        setError('Unable to load report data.');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const totalTasks = tasks.length;

  const todoTasks = tasks.filter(
    task => task.status === 'To Do'
  ).length;

  const progressTasks = tasks.filter(
    task => task.status === 'In Progress'
  ).length;

  const completedTasks = tasks.filter(
    task => task.status === 'Completed'
  ).length;

  const completionPercentage = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const statusMatch =
        statusFilter === 'All' ||
        task.status === statusFilter;

      const priorityMatch =
        priorityFilter === 'All' ||
        task.priority === priorityFilter;

      return statusMatch && priorityMatch;
    });
  }, [tasks, statusFilter, priorityFilter]);

  const getEmployeeTaskCount = (employeeId) => {
    return tasks.filter(
      task => task.assignedEmployee?.employeeId === employeeId
    ).length;
  };

  const getProjectTaskCount = (projectId) => {
    return tasks.filter(
      task => task.project?.projectId === projectId
    ).length;
  };

  const downloadCSV = () => {
    const headers = [
      'Task ID',
      'Task Title',
      'Project',
      'Assigned Employee',
      'Priority',
      'Status',
      'Due Date'
    ];

    const rows = filteredTasks.map(task => [
      task.taskId,
      task.title,
      task.project?.projectName || '-',
      task.assignedEmployee?.fullName || '-',
      task.priority || '-',
      task.status || '-',
      task.dueDate || '-'
    ]);

    const escapeCSV = value =>
      `"${String(value ?? '').replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row => row.map(escapeCSV).join(','))
    ].join('\n');

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'employee-task-report.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="container-fluid">
      <h2>Reports & Analytics</h2>
      <p>Loading report data...</p>
    </div>;
  }

  if (error) {
    return <div className="container-fluid">
      <h2>Reports & Analytics</h2>
      <div className="alert alert-danger">{error}</div>
    </div>;
  }

  return (
    <div className="container-fluid">

      <h2 className="mb-2">Reports & Analytics</h2>

      <p className="text-muted">
        Monitor employee performance and project progress.
      </p>

      {/* Summary Cards */}
      <div className="row g-3 mt-3">

        {[
          { title: 'Total Tasks', count: totalTasks, color: 'primary' },
          { title: 'To Do', count: todoTasks, color: 'secondary' },
          { title: 'In Progress', count: progressTasks, color: 'info' },
          { title: 'Completed', count: completedTasks, color: 'success' }
        ].map(item => (
          <div className="col-md-3" key={item.title}>
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h6 className="text-muted">{item.title}</h6>
                <h2 className={`text-${item.color}`}>
                  {item.count}
                </h2>
              </div>
            </div>
          </div>
        ))}

      </div>

      {/* Completion Progress */}
      <div className="card shadow-sm p-4 mt-4">

        <h5>Overall Task Completion</h5>

        <div className="d-flex justify-content-between mt-3">
          <span>Completion Progress</span>
          <strong>{completionPercentage}%</strong>
        </div>

        <div
          className="progress mt-2"
          style={{ height: '14px' }}
        >
          <div
            className="progress-bar bg-success"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

      </div>

      {/* Filters and Export */}
      <div className="card shadow-sm p-4 mt-4">

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

          <h5 className="mb-0">Task Report</h5>

          <button
            className="btn btn-success"
            onClick={downloadCSV}
          >
            Download CSV
          </button>

        </div>

        <div className="row mt-3">

          <div className="col-md-6 mb-3">
            <label className="form-label">Filter by Status</label>

            <select
              className="form-select"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Filter by Priority</label>

            <select
              className="form-select"
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

        </div>

        <div className="table-responsive mt-2">

          <table className="table table-bordered table-hover align-middle">

            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Task</th>
                <th>Project</th>
                <th>Assigned Employee</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
              </tr>
            </thead>

            <tbody>

              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">
                    No tasks found.
                  </td>
                </tr>
              ) : (
                filteredTasks.map(task => (
                  <tr key={task.taskId}>
                    <td>{task.taskId}</td>
                    <td>{task.title}</td>
                    <td>{task.project?.projectName || '-'}</td>
                    <td>{task.assignedEmployee?.fullName || '-'}</td>
                    <td>{task.priority || '-'}</td>
                    <td>
                      <span className={`badge ${
                        task.status === 'Completed'
                          ? 'bg-success'
                          : task.status === 'In Progress'
                          ? 'bg-primary'
                          : 'bg-secondary'
                      }`}>
                        {task.status}
                      </span>
                    </td>
                    <td>{task.dueDate || '-'}</td>
                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

        <small className="text-muted">
          Showing {filteredTasks.length} of {totalTasks} tasks.
        </small>

      </div>

      {/* Employee-wise Report */}
      <div className="card shadow-sm p-4 mt-4">

        <h5>Employee-wise Task Summary</h5>

        <div className="table-responsive mt-3">

          <table className="table table-bordered table-hover">

            <thead className="table-light">
              <tr>
                <th>Employee ID</th>
                <th>Employee Name</th>
                <th>Assigned Tasks</th>
              </tr>
            </thead>

            <tbody>

              {employees.map(employee => (
                <tr key={employee.employeeId}>
                  <td>{employee.employeeId}</td>
                  <td>{employee.fullName}</td>
                  <td>{getEmployeeTaskCount(employee.employeeId)}</td>
                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* Project-wise Report */}
      <div className="card shadow-sm p-4 mt-4">

        <h5>Project-wise Task Summary</h5>

        <div className="table-responsive mt-3">

          <table className="table table-bordered table-hover">

            <thead className="table-light">
              <tr>
                <th>Project ID</th>
                <th>Project Name</th>
                <th>Total Tasks</th>
              </tr>
            </thead>

            <tbody>

              {projects.map(project => (
                <tr key={project.projectId}>
                  <td>{project.projectId}</td>
                  <td>{project.projectName}</td>
                  <td>{getProjectTaskCount(project.projectId)}</td>
                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default Reports;
