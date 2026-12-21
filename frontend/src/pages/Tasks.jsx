
import { useState, useEffect, useMemo } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../api/api';

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [taskRes, projectRes, employeeRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/projects'),
        api.get('/employees')
      ]);

      setTasks(taskRes.data);
      setProjects(projectRes.data);
      setEmployees(employeeRes.data);
      setError('');
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Unable to fetch task information. Please check your login and backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  const handleCancel = () => {
    setEditingId(null);
    formik.resetForm();
    setMessage('');
    setError('');
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) =>
      task.title?.toLowerCase().includes(search.toLowerCase())
    );
  }, [tasks, search]);

  const getStatusClass = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-success';
      case 'In Progress':
        return 'bg-primary';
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

            {projects.map((project) => (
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

            {employees.map((employee) => (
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
            {editingId ? 'Update Task' : 'Create Task'}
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

      {/* Task List */}

      <div className="mt-4">

        <h5>Task List</h5>

        <input
          type="text"
          className="form-control mb-3"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading ? (
          <p>Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <div className="alert alert-info">
            No tasks found.
          </div>
        ) : (

          <div className="table-responsive">

            <table className="table table-bordered table-hover">

              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Task Title</th>
                  <th>Project</th>
                  <th>Assigned Employee</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredTasks.map((task) => (
                  <tr key={task.taskId}>

                    <td>{task.taskId}</td>

                    <td>{task.title}</td>

                    <td>
                      {task.project?.projectName ||
                        `Project #${task.project?.projectId || '-'}`}
                    </td>

                    <td>
                      {task.assignedEmployee?.fullName ||
                        `Employee #${task.assignedEmployee?.employeeId || '-'}`}
                    </td>

                    <td>{task.priority}</td>

                    <td>{task.dueDate}</td>

                    <td>
                      <span className={`badge ${getStatusClass(task.status)}`}>
                        {task.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="btn btn-sm btn-info text-white me-1"
                        onClick={() => handleEdit(task)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(task.taskId)}
                      >
                        Delete
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}

export default Tasks;
