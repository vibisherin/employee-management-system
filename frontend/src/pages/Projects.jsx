
import { useState, useEffect } from "react";
import api from "../api/api";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Role-based permissions
  const role = localStorage.getItem("role");
  const canManage = role === "ADMIN" || role === "MANAGER";
  const isAdmin = role === "ADMIN";

  const [formData, setFormData] = useState({
    projectName: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "Not Started",
    manager: { employeeId: "" }
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProjects();
    fetchEmployees();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get("/projects");
      setProjects(response.data);
    } catch (err) {
      setError("Unable to load projects.");
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data);
    } catch (err) {
      setError("Unable to load employees.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "managerId") {
      setFormData({
        ...formData,
        manager: { employeeId: value }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const resetForm = () => {
    setFormData({
      projectName: "",
      description: "",
      startDate: "",
      endDate: "",
      status: "Not Started",
      manager: { employeeId: "" }
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (
      formData.endDate &&
      formData.startDate &&
      formData.endDate < formData.startDate
    ) {
      setError("End date cannot be before start date.");
      return;
    }

    const projectData = {
      ...formData,
      manager: formData.manager.employeeId
        ? { employeeId: Number(formData.manager.employeeId) }
        : null
    };

    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, projectData);
        setMessage("Project updated successfully!");
      } else {
        await api.post("/projects", projectData);
        setMessage("Project added successfully!");
      }

      resetForm();
      fetchProjects();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save project."
      );
    }
  };

  const handleEdit = (project) => {
    setEditingId(project.projectId);

    setFormData({
      projectName: project.projectName || "",
      description: project.description || "",
      startDate: project.startDate || "",
      endDate: project.endDate || "",
      status: project.status || "Not Started",
      manager: {
        employeeId: project.manager?.employeeId || ""
      }
    });

    setMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      await api.delete(`/projects/${id}`);
      setMessage("Project deleted successfully!");
      fetchProjects();

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete project."
      );
    }
  };

  const handleView = (project) => {
    const managerName = project.manager?.fullName || "Not assigned";

    alert(
      `Project: ${project.projectName}\n` +
      `Description: ${project.description || "N/A"}\n` +
      `Status: ${project.status || "N/A"}\n` +
      `Manager: ${managerName}\n` +
      `Start Date: ${project.startDate || "N/A"}\n` +
      `End Date: ${project.endDate || "N/A"}`
    );
  };

  return (
    <div className="container-fluid py-3">
      <h2 className="mb-2">Project Management</h2>

      <p className="text-muted">
        Create, assign and manage organization projects.
      </p>

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Project Form - ADMIN and MANAGER only */}
      {canManage && (
        <div className="card shadow-sm mb-4">
          <div className="card-header bg-primary text-white">
            {editingId ? "Edit Project" : "Add New Project"}
          </div>

          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label className="form-label">Project Name *</label>
                  <input
                    type="text"
                    name="projectName"
                    className="form-control"
                    value={formData.projectName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Project Manager</label>
                  <select
                    name="managerId"
                    className="form-select"
                    value={formData.manager.employeeId}
                    onChange={handleChange}
                  >
                    <option value="">Select Manager</option>

                    {employees.map((employee) => (
                      <option
                        key={employee.employeeId}
                        value={employee.employeeId}
                      >
                        {employee.fullName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    rows="2"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Start Date</label>
                  <input
                    type="date"
                    name="startDate"
                    className="form-control"
                    value={formData.startDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">End Date</label>
                  <input
                    type="date"
                    name="endDate"
                    className="form-control"
                    value={formData.endDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label">Status</label>
                  <select
                    name="status"
                    className="form-select"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>

              </div>

              <div className="mt-3">
                <button type="submit" className="btn btn-primary me-2">
                  {editingId ? "Update Project" : "Add Project"}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Clear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Project Table */}
      <div className="card shadow-sm">
        <div className="card-header">
          <h5 className="mb-0">
            All Projects ({projects.length})
          </h5>
        </div>

        <div className="card-body table-responsive">
          <table className="table table-bordered table-hover align-middle">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Project Name</th>
                <th>Manager</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {projects.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">
                    No projects found.
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <tr key={project.projectId}>
                    <td>{project.projectId}</td>
                    <td>{project.projectName}</td>

                    <td>
                      {project.manager?.fullName || "Not assigned"}
                    </td>

                    <td>{project.startDate || "-"}</td>
                    <td>{project.endDate || "-"}</td>

                    <td>
                      <span className="badge bg-info text-dark">
                        {project.status || "Not Started"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="btn btn-sm btn-info me-1 mb-1"
                        onClick={() => handleView(project)}
                      >
                        View
                      </button>

                      {canManage && (
                        <button
                          className="btn btn-sm btn-warning me-1 mb-1"
                          onClick={() => handleEdit(project)}
                        >
                          Edit
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          className="btn btn-sm btn-danger mb-1"
                          onClick={() => handleDelete(project.projectId)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Projects;
