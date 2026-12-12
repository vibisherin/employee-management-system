
import { useState, useMemo } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';

function Tasks() {

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');

  const formik = useFormik({

    initialValues: {
      title: '',
      assignedTo: '',
      priority: '',
      deadline: ''
    },

    validationSchema: Yup.object({
      title: Yup.string()
        .min(3, 'Task title must contain at least 3 characters')
        .required('Task title is required'),

      assignedTo: Yup.string()
        .required('Please select an employee'),

      priority: Yup.string()
        .required('Please select priority'),

      deadline: Yup.date()
        .required('Deadline is required')
    }),

    onSubmit: (values, { resetForm }) => {

      setTasks((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...values,
          status: 'To Do'
        }
      ]);

      resetForm();
    }
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) =>
      task.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [tasks, search]);

  return (
    <div className="container-fluid">

      <h2>Task Management</h2>

      <form onSubmit={formik.handleSubmit} className="card p-4 mt-3">

        <h5>Create New Task</h5>

        <input
          className="form-control mb-2"
          name="title"
          placeholder="Enter task title"
          {...formik.getFieldProps('title')}
        />

        {formik.touched.title && formik.errors.title && (
          <p className="text-danger">{formik.errors.title}</p>
        )}

        <select
          className="form-select mb-2"
          {...formik.getFieldProps('assignedTo')}
        >
          <option value="">Assign Employee</option>
          <option value="Sherin">Sherin</option>
          <option value="Harini">Harini</option>
          <option value="Thangamalar">Thangamalar</option>
        </select>

        {formik.touched.assignedTo && formik.errors.assignedTo && (
          <p className="text-danger">{formik.errors.assignedTo}</p>
        )}

        <select
          className="form-select mb-2"
          {...formik.getFieldProps('priority')}
        >
          <option value="">Select Priority</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        {formik.touched.priority && formik.errors.priority && (
          <p className="text-danger">{formik.errors.priority}</p>
        )}

        <input
          type="date"
          className="form-control mb-3"
          {...formik.getFieldProps('deadline')}
        />

        {formik.touched.deadline && formik.errors.deadline && (
          <p className="text-danger">{formik.errors.deadline}</p>
        )}

        <button type="submit" className="btn btn-primary">
          Create Task
        </button>

      </form>

      <input
        className="form-control mt-4 mb-3"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <h5>Task List</h5>

      {filteredTasks.map((task) => (
        <div key={task.id} className="card p-3 mb-2">

          <h6>{task.title}</h6>

          <p>Assigned To: {task.assignedTo}</p>

          <p>Priority: {task.priority}</p>

          <p>Deadline: {task.deadline}</p>

          <span className="badge bg-secondary">
            {task.status}
          </span>

        </div>
      ))}

    </div>
  );
}

export default Tasks;
