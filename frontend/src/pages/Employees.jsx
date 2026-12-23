
import { useEffect, useState } from "react";
import api from "../api/api";

function Employees() {
  const role = localStorage.getItem("role");
  const isAdmin = role === "ADMIN";

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    department: "",
    designation: "",
    phone: "",
  });

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data);
      setError("");
    } catch (err) {
      console.error("Error fetching employees:", err);
      setError("Unable to fetch employees.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      fullName: "",
      department: "",
      designation: "",
      phone: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/employees", formData);

      setSuccess("Employee added successfully!");
      setError("");
      resetForm();

      await fetchEmployees();
    } catch (err) {
      console.error("Error adding employee:", err);
      setError("Unable to add employee.");
      setSuccess("");
    }
  };

  const handleEdit = (employee) => {
    setEditingId(employee.employeeId);

    setFormData({
      fullName: employee.fullName,
      department: employee.department,
      designation: employee.designation,
      phone: employee.phone,
    });

    setSuccess("");
    setError("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      await api.put(`/employees/${editingId}`, formData);

      setSuccess("Employee updated successfully!");
      setError("");
      resetForm();

      await fetchEmployees();
    } catch (err) {
      console.error("Error updating employee:", err);
      setError("Unable to update employee.");
      setSuccess("");
    }
  };

  const handleDelete = async (employeeId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/employees/${employeeId}`);

      setSuccess("Employee deleted successfully!");
      setError("");

      if (editingId === employeeId) {
        resetForm();
      }

      await fetchEmployees();
    } catch (err) {
      console.error("Error deleting employee:", err);
      setError("Unable to delete employee.");
      setSuccess("");
    }
  };

  const handleCancel = () => {
    resetForm();
    setSuccess("");
    setError("");
  };

  return (
    <div className="container mt-4">
      <h2>Employee Management</h2>

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Only ADMIN can add or update employees */}
      {isAdmin && (
        <div className="card p-3 mt-3">
          <h4>
            {editingId ? "Edit Employee" : "Add New Employee"}
          </h4>

          <form onSubmit={editingId ? handleUpdate : handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label>Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Department</label>
                <input
                  type="text"
                  className="form-control"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Designation</label>
                <input
                  type="text"
                  className="form-control"
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label>Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              {editingId ? "Update Employee" : "Add Employee"}
            </button>

            {editingId && (
              <button
                type="button"
                className="btn btn-secondary ms-2"
                onClick={handleCancel}
              >
                Cancel
              </button>
            )}
          </form>
        </div>
      )}

      <h4 className="mt-4">Employee List</h4>

      {loading ? (
        <p>Loading employees...</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped mt-3">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Phone</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {employees.length > 0 ? (
                employees.map((employee) => (
                  <tr key={employee.employeeId}>
                    <td>{employee.employeeId}</td>
                    <td>{employee.fullName}</td>
                    <td>{employee.department}</td>
                    <td>{employee.designation}</td>
                    <td>{employee.phone}</td>

                    {isAdmin && (
                      <td>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => handleEdit(employee)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            handleDelete(employee.employeeId)
                          }
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="text-center">
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Employees;
