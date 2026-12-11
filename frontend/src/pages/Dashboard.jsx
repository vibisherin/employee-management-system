
function Dashboard() {
  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome to the Employee Task Management System!</p>

      <div className="row g-3 mt-3">

        <div className="col-md-4">
          <div className="stat-card">
            <h6>Total Employees</h6>
            <h2>25</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stat-card">
            <h6>Total Projects</h6>
            <h2>8</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="stat-card">
            <h6>Total Tasks</h6>
            <h2>42</h2>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
