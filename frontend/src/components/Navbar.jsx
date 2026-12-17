
import { useNavigate } from "react-router-dom";

function Navbar() {

  const navigate = useNavigate();

  const username = localStorage.getItem("username") || "Admin";

  const handleLogout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    navigate("/login", { replace: true });
  };

  return (
    <nav className="top-navbar">

      <div>
        <h5>Employee Task Management</h5>
        <small>Manage your workspace</small>
      </div>

      <div className="user-info">

        <div className="user-avatar">
          {username.charAt(0).toUpperCase()}
        </div>

        <span>{username}</span>

        <button
          className="btn btn-danger btn-sm ms-3"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>

    </nav>
  );
}

export default Navbar;
