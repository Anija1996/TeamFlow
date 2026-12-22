
import useAuth from "../../hooks/useAuth";

function Topbar() {
  const { user } = useAuth();

  return (
    <header className="teamflow-topbar">
      <div className="topbar-brand">
        <span className="topbar-brand-icon">T</span>
        <span>TeamFlow</span>
      </div>

      <div className="topbar-user">
        <span className="topbar-role">{user?.role}</span>

        <div className="topbar-profile">
          <div className="topbar-avatar">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>

          <span>{user?.name}</span>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
