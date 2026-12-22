
import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import {
  getCurrentUser,
  updateProfile,
  changePassword
} from "../services/authService";

function ProfilePage() {
  const { token, user, updateAuthUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      const result = await getCurrentUser(token);
      setName(result.data.name || "");
      setPhone(result.data.phone || "");
    } catch (error) {
      setError(error.message);
    }
  }, [token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleProfileUpdate = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const result = await updateProfile({ name, phone }, token);
      updateAuthUser(result.data);
      setMessage("Profile updated successfully.");
    } catch (error) {
      setError(error.message);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const result = await changePassword(
        { currentPassword, newPassword },
        token
      );

      setMessage(result.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="container-fluid py-3">
      <h3>Profile / Settings</h3>
      <p className="text-muted">Manage your account details.</p>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card p-4 mb-4">
        <h5>Profile Information</h5>

        <form onSubmit={handleProfileUpdate}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              className="form-control"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              className="form-control"
              value={user?.email || ""}
              disabled
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-control"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              maxLength="10"
              pattern="[0-9]{10}"
            />
          </div>

          <p className="text-muted">Role: {user?.role}</p>
          <button className="btn btn-primary">Save Profile</button>
        </form>
      </div>

      <div className="card p-4">
        <h5>Change Password</h5>

        <form onSubmit={handlePasswordChange}>
          <div className="mb-3">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className="form-control"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength="8"
              required
            />
          </div>

          <button className="btn btn-primary">Change Password</button>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
