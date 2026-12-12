
import { useState, useEffect, useMemo, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';

function Employees() {

  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');

  const nameRef = useRef(null);

  // useEffect
  useEffect(() => {
    console.log('Employee page loaded');
  }, []);

  // Yup validation
  const validationSchema = Yup.object({
    name: Yup.string()
      .min(3, 'Name must contain at least 3 characters')
      .required('Name is required'),

    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),

    department: Yup.string()
      .required('Department is required')
  });

  // Formik
  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      department: ''
    },

    validationSchema,

    onSubmit: (values, { resetForm }) => {
      setEmployees((prev) => [
        ...prev,
        { id: Date.now(), ...values }
      ]);

      resetForm();
      nameRef.current.focus();
    }
  });

  // useMemo
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) =>
      emp.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [employees, search]);

  return (
    <div className="container-fluid">

      <h2>Employee Management</h2>

      <form onSubmit={formik.handleSubmit} className="card p-4 mt-3">

        <h5>Add Employee</h5>

        <input
          ref={nameRef}
          className="form-control mb-2"
          name="name"
          placeholder="Employee Name"
          {...formik.getFieldProps('name')}
        />

        {formik.touched.name && formik.errors.name && (
          <p className="text-danger">{formik.errors.name}</p>
        )}

        <input
          className="form-control mb-2"
          name="email"
          placeholder="Email Address"
          {...formik.getFieldProps('email')}
        />

        {formik.touched.email && formik.errors.email && (
          <p className="text-danger">{formik.errors.email}</p>
        )}

        <select
          className="form-select mb-2"
          name="department"
          {...formik.getFieldProps('department')}
        >
          <option value="">Select Department</option>
          <option value="IT">IT</option>
          <option value="HR">HR</option>
          <option value="Finance">Finance</option>
          <option value="Marketing">Marketing</option>
        </select>

        {formik.touched.department && formik.errors.department && (
          <p className="text-danger">{formik.errors.department}</p>
        )}

        <button type="submit" className="btn btn-primary mt-2">
          Add Employee
        </button>

      </form>

      <input
        className="form-control mt-4 mb-3"
        placeholder="Search employees..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <h5>Employee List</h5>

      {filteredEmployees.map((emp) => (
        <div key={emp.id} className="card p-3 mb-2">
          <h6>{emp.name}</h6>
          <p>{emp.email}</p>
          <span>{emp.department}</span>
        </div>
      ))}

    </div>
  );
}

export default Employees;
