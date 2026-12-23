
import { useState, useEffect, useMemo } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../api/api';

function Tasks() {
  const role = localStorage.getItem('role');

  const isAdmin = role === 'ADMIN';
  const canManageTasks = isAdmin || role === 'MANAGER';

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch tasks, projects and employees
  const fetchData = async () => {
    setLoading(true);
    setError('');

    try {
      const taskRes = await api.get('/tasks');
      setTasks(taskRes.data);
    } catch (err) {
      console.error('Task fetch error:', err);
      setError('Unable to fetch tasks. Please check your login.');
    }

    try {
      const projectRes = await api.get('/projects');
      setProjects(projectRes.data);
    } catch (err) {
      console.error('Project fetch error:', err);
    }

    try {
      const employeeRes = await api.get('/employees');
      setEmployees(employeeRes.data);
    } catch (err) {
      console.error('Employee fetch error:', err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Formik form
  const formik = useFormik({
    initialValues: {
      title: '',
      description: '',
      projectId: '',
      assignedEmployeeId: '',
      priority: '',
      dueDate: '',
      status: 'To Do'
    },

    validationSchema: Yup.object({
      title: Yup.string()
        .min(3, 'Task title must contain at least 3 characters')
        .required('Task title is required'),

      projectId: Yup.string()
        .required('Please select a project'),

      assignedEmployeeId: Yup.string()
        .required('Please select an employee'),

      priority: Yup.string()
        .required('Please select priority'),

      dueDate: Yup.string()
        .required('Due date is required')
    }),

    onSubmit: async (values, { resetForm }) => {
      try {
        setError('');
        setMessage('');

        const taskData = {
          title: values.title,
          description: values.description,
          priority: values.priority,
          status: values.status,
          dueDate: values.dueDate,
          project: {
            projectId: Number(values.projectId)
          },
          assignedEmployee: {
            employeeId: Number(values.assignedEmployeeId)
          }
        };

        if (editingId) {
          await api.put(`/tasks/${editingId}`, taskData);
          setMessage('Task updated successfully!');
        } else {
          await api.post('/tasks', taskData);
          setMessage('Task created successfully!');
        }

        resetForm();
        setEditingId(null);
        await fetchData();

      } catch (err) {
        console.error('Save error:', err);
        setError(
          err.response?.data?.message ||
          'Unable to save task. Please check your permissions.'
        );
      }
    }
  });

  // Edit task
  const handleEdit = (task) => {
    setEditingId(task.taskId);

    formik.setValues({
      title: task.title || '',
      description: task.description || '',
      projectId: task.project?.projectId
        ? String(task.project.projectId)
        : '',
      assignedEmployeeId: task.assignedEmployee?.employeeId
        ? String(task.assignedEmployee.employeeId)
        : '',
      priority: task.priority || '',
      dueDate: task.dueDate || '',
      status: task.status || 'To Do'
    });

    setMessage('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await api.delete(`/tasks/${id}`);
      setMessage('Task deleted successfully!');
      setError('');
      await fetchData();
    } catch (err) {
      console.error('Delete error:', err);
      setError('Unable to delete task. Please check your permissions.');
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setEditingId(null);
    formik.resetForm();
    setMessage('');
    setError('');
  };

  // Update task status using PATCH
  const handleStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;

    const previousStatus = task.status;

    setUpdatingId(task.taskId);
    setError('');
    setMessage('');

    setTasks(prev =>
      prev.map(item =>
        item.taskId === task.taskId
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      await api.patch(`/tasks/${task.taskId}/status`, {
        status: newStatus
      });

      setMessage(`Task "${task.title}" moved to ${newStatus}!`);

    } catch (err) {
      console.error('Status update error:', err);

      setTasks(prev =>
        prev.map(item =>
          item.taskId === task.taskId
            ? { ...item, status: previousStatus }
            : item
        )
      );

      setError(
        err.response?.data?.message ||
        'Unable to update task status. Please check your permissions.'
      );

    } finally {
      setUpdatingId(null);
    }
  };

  // Search tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task =>
      task.title?.toLowerCase().includes(search.toLowerCase())
    );
  }, [tasks, search]);

  const statuses = [
    {
      name: 'To Do',
      color: 'secondary',
      heading: 'To Do Tasks'
    },
    {
      name: 'In Progress',
      color: 'primary',
      heading: 'In Progress Tasks'
    },
    {
      name: 'Completed',
      color: 'success',
      heading: 'Completed Tasks'
    }
  ];

  // Priority badge
  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-danger';
      case 'Medium':
        return 'bg-warning text-dark';
      case 'Low':
        return 'bg-success';
      default:
        return 'bg-secondary';
    }
  };

  return (
    <div className="container-fluid">

      <h2>Task Management</h2>

      <p className="text-muted">
        Create, assign and manage employee tasks.
      </p>

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Create / Edit Task Form */}
      {canManageTasks && (
        <div className="card p-4 mt-3 shadow-sm">

          <h5>
            {editingId ? 'Edit Task' : 'Create New Task'}
          </h5>

          <form onSubmit={formik.handleSubmit}>

            <label className="form-label">Task Title</label>

            <input
              type="text"
              className="form-control mb-2"
              name="title"
              placeholder="Enter task title"
              {...formik.getFieldProps('title')}
            />

            {formik.touched.title && formik.errors.title && (
              <small className="text-danger">
                {formik.errors.title}
              </small>
            )}

            <label className="form-label mt-2">Description</label>

            <textarea
              className="form-control mb-3"
              name="description"
              rows="3"
              placeholder="Enter task description"
              {...formik.getFieldProps('description')}
            />

            <label className="form-label">Select Project</label>

            <select
              className="form-select mb-2"
              name="projectId"
              {...formik.getFieldProps('projectId')}
            >
              <option value="">Select Project</option>

              {projects.map(project => (
                <option
                  key={project.projectId}
                  value={project.projectId}
                >
                  {project.projectName}
                </option>
              ))}
            </select>

            {formik.touched.projectId && formik.errors.projectId && (
              <small className="text-danger">
                {formik.errors.projectId}
              </small>
            )}

            <label className="form-label mt-2">Assign Employee</label>

            <select
              className="form-select mb-2"
              name="assignedEmployeeId"
              {...formik.getFieldProps('assignedEmployeeId')}
            >
              <option value="">Select Employee</option>

              {employees.map(employee => (
                <option
                  key={employee.employeeId}
                  value={employee.employeeId}
                >
                  {employee.fullName}
                </option>
              ))}
            </select>

            {formik.touched.assignedEmployeeId &&
              formik.errors.assignedEmployeeId && (
                <small className="text-danger">
                  {formik.errors.assignedEmployeeId}
                </small>
              )}

            <label className="form-label mt-2">Priority</label>

            <select
              className="form-select mb-2"
              name="priority"
              {...formik.getFieldProps('priority')}
            >
              <option value="">Select Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {formik.touched.priority && formik.errors.priority && (
              <small className="text-danger">
                {formik.errors.priority}
              </small>
            )}

            <label className="form-label mt-2">Due Date</label>

            <input
              type="date"
              className="form-control mb-2"
              name="dueDate"
              {...formik.getFieldProps('dueDate')}
            />

            {formik.touched.dueDate && formik.errors.dueDate && (
              <small className="text-danger">
                {formik.errors.dueDate}
              </small>
            )}

            <label className="form-label mt-2">Task Status</label>

            <select
              className="form-select mb-3"
              name="status"
              {...formik.getFieldProps('status')}
            >
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              type="submit"
              className="btn btn-primary me-2"
              disabled={formik.isSubmitting}
            >
              {formik.isSubmitting
                ? 'Saving...'
                : editingId ? 'Update Task' : 'Create Task'}
            </button>

            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
              >
                Cancel
              </button>
            )}

          </form>
        </div>
      )}

      {/* Kanban Board */}
      <div className="mt-4">

        <h4 className="mb-3">Task Workflow Board</h4>

        <input
          type="text"
          className="form-control mb-4"
          placeholder="Search tasks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {loading ? (
          <p>Loading tasks...</p>
        ) : (

          <div className="row">

            {statuses.map(status => {

              const statusTasks = filteredTasks.filter(
                task => task.status === status.name
              );

              return (
                <div
                  className="col-lg-4 col-md-6 mb-4"
                  key={status.name}
                >

                  <div className="card h-100 shadow-sm">

                    <div className={`card-header bg-${status.color} text-white`}>
                      <h5 className="mb-0">
                        {status.heading}
                        <span className="badge bg-light text-dark ms-2">
                          {statusTasks.length}
                        </span>
                      </h5>
                    </div>

                    <div className="card-body bg-light">

                      {statusTasks.length === 0 ? (

                        <p className="text-muted text-center mt-3">
                          No tasks available
                        </p>

                      ) : (

                        statusTasks.map(task => (

                          <div
                            className="card mb-3 shadow-sm"
                            key={task.taskId}
                          >

                            <div className="card-body">

                              <h6 className="card-title">
                                {task.title}
                              </h6>

                              <p className="text-muted small">
                                {task.description}
                              </p>

                              <p className="mb-1 small">
                                <strong>Project:</strong>{' '}
                                {task.project?.projectName ||
                                  `Project #${task.project?.projectId || '-'}`}
                              </p>

                              <p className="mb-1 small">
                                <strong>Assigned To:</strong>{' '}
                                {task.assignedEmployee?.fullName ||
                                  `Employee #${task.assignedEmployee?.employeeId || '-'}`}
                              </p>

                              <p className="mb-2 small">
                                <strong>Due Date:</strong>{' '}
                                {task.dueDate || '-'}
                              </p>

                              <div className="mb-3">
                                <span className={`badge ${getPriorityClass(task.priority)}`}>
                                  {task.priority}
                                </span>
                              </div>

                              {/* Only ADMIN and MANAGER can update status */}
                              {canManageTasks && (
                                <>
                                  <label className="form-label small fw-bold">
                                    Update Status
                                  </label>

                                  <select
                                    className="form-select form-select-sm mb-3"
                                    value={task.status}
                                    disabled={updatingId === task.taskId}
                                    onChange={e =>
                                      handleStatusChange(task, e.target.value)
                                    }
                                  >
                                    <option value="To Do">To Do</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                  </select>

                                  {updatingId === task.taskId && (
                                    <small className="text-primary">
                                      Updating status...
                                    </small>
                                  )}
                                </>
                              )}

                              <div className="d-flex gap-2">

                                {/* ADMIN and MANAGER can edit */}
                                {canManageTasks && (
                                  <button
                                    className="btn btn-sm btn-info text-white"
                                    onClick={() => handleEdit(task)}
                                  >
                                    Edit
                                  </button>
                                )}

                                {/* Only ADMIN can delete */}
                                {isAdmin && (
                                  <button
                                    className="btn btn-sm btn-danger"
                                    onClick={() => handleDelete(task.taskId)}
                                  >
                                    Delete
                                  </button>
                                )}

                              </div>

                            </div>

                          </div>

                        ))

                      )}

                    </div>
                  </div>

                </div>
              );
            })}

          </div>

        )}

      </div>

    </div>
  );
}

export default Tasks;
