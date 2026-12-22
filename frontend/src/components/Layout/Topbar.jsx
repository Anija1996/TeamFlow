import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const openProfile = () => {
    setShowProfileMenu(false);
    navigate("/profile");
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="teamflow-topbar">
      <div className="topbar-brand">
        <span className="topbar-brand-icon">T</span>
        <span>TeamFlow</span>
      </div>

      <div className="topbar-user">
        <span className="topbar-role">{user?.role}</span>

        <div className="position-relative">
          <button
            type="button"
            className="topbar-profile border-0 bg-transparent text-light"
            onClick={() => setShowProfileMenu((previous) => !previous)}
            aria-label="Open account menu"
            aria-expanded={showProfileMenu}
          >
            <span className="topbar-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </span>
            <span>{user?.name}</span>
            <span aria-hidden="true">▾</span>
          </button>

          {showProfileMenu && (
            <div
              className="dropdown-menu dropdown-menu-end show"
              style={{ position: "absolute", right: 0, top: "100%" }}
            >
              <div className="px-3 py-2">
                <strong>{user?.name || "User"}</strong>
                <div className="small text-muted">
                  {user?.designation || user?.role}
                </div>
              </div>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-item"
                onClick={openProfile}
              >
                Profile
              </button>

              <button
                type="button"
                className="dropdown-item text-danger"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;