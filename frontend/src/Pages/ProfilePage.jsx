import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getCurrentUser } from "../services/authService";

function ProfilePage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(user || {});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      const result = await getCurrentUser(token);
      setProfile(result.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <div className="container-fluid py-3">
      <h3>My Profile</h3>
      <p className="text-muted">View your personal and account information.</p>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card p-4 mb-4">
        <div className="d-flex flex-wrap align-items-center gap-3">
          <div
            className="topbar-avatar d-flex align-items-center justify-content-center"
            style={{ width: "65px", height: "65px", fontSize: "25px" }}
          >
            {(profile.name || "U").charAt(0).toUpperCase()}
          </div>

          <div className="flex-grow-1">
            <h4 className="mb-1">{profile.name || "User"}</h4>
            <p className="text-muted mb-0">
              {profile.designation || profile.role || "TeamFlow User"}
            </p>
          </div>

          <div className="d-flex flex-wrap gap-2 ms-auto">
            <button
              type="button"
              className="btn btn-outline-light"
              onClick={() => navigate("/edit-profile")}
            >
              <span className="me-2">✎</span>
              Edit Profile
            </button>

            <button
              type="button"
              className="btn btn-outline-light"
              onClick={() => navigate("/change-password")}
            >
              <span className="me-2">♙</span>
              Change Password
            </button>
          </div>
        </div>

        <hr className="border-secondary my-4" />

        <h5>Profile Details</h5>
        <p className="text-muted">
          Your personal information and account details.
        </p>

        <div className="row g-4 mt-1">
          <div className="col-md-6">
            <label className="text-muted small">Full Name</label>
            <p>{profile.name || "—"}</p>
          </div>

          <div className="col-md-6">
            <label className="text-muted small">Email Address</label>
            <p>{profile.email || "—"}</p>
          </div>

          <div className="col-md-6">
            <label className="text-muted small">Phone Number</label>
            <p>{profile.phone || "—"}</p>
          </div>

          <div className="col-md-6">
            <label className="text-muted small">Designation</label>
            <p>{profile.designation || "—"}</p>
          </div>

          <div className="col-md-6">
            <label className="text-muted small">Account Role</label>
            <p>{profile.role || "—"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;