import { NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function Sidebar() {
  const { user } = useAuth();

  const links = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Projects", path: "/projects" },
    { label: "Tasks", path: "/tasks" },
    { label: "Activity History", path: "/activity-history" }
  ];

  if (user?.role === "Admin") {
    links.push({ label: "User Management", path: "/users" });
  }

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
    </aside>
  );
}

export default Sidebar;