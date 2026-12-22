import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Projects", path: "/projects" },
    ...(user?.role !== "Admin"
      ? [{ label: "Tasks", path: "/tasks", roles: ["Project Manager", "Team Member"] }]
      : []),
    { label: "Team", path: "/team", roles: ["Admin", "Project Manager"] },
    { label: "User Management", path: "/users", roles: ["Admin"] },
    { label: "Profile / Settings", path: "/profile" }
  ];

  return (
    <aside className="teamflow-sidebar">
      <div className="sidebar-heading">
        {user?.role?.toUpperCase()} PANEL
      </div>

      <nav className="sidebar-navigation">
        {links
          .filter((link) => !link.roles || link.roles.includes(user?.role))
          .map((link) => (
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
        onClick={() => {
          logout();
          navigate("/login", { replace: true });
        }}
      >
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;