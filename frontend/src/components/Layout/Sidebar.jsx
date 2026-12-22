
import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Projects", path: "/projects" }
  ];

  if (
    user?.role === "Admin" ||
    user?.role === "Project Manager" ||
    user?.role === "Team Member"
  ) {
    links.push({ label: "Tasks", path: "/tasks" });
  }

  if (user?.role === "Admin") {
    links.push({ label: "User Management", path: "/users" });
  }

  links.push({ label: "Profile / Settings", path: "/profile" });

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="teamflow-sidebar">
      <div className="sidebar-heading">
        {user?.role?.toUpperCase()} PANEL
      </div>

      <nav className="sidebar-navigation">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        className="sidebar-logout"
        onClick={handleLogout}
      >
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
