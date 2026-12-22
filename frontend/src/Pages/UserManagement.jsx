
import { useState } from "react";
import useAuth from "../hooks/useAuth";
import useUserManagement from "../hooks/useUserManagement";
import { resetUserPassword } from "../services/userService";
import UserForm from "../components/team/UserForm";
import UserTable from "../components/team/UserTable";

function UserManagement() {
  const { token, user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const {
    users,
    filteredUsers,
    search,
    setSearch,
    loading,
    saving,
    error,
    message,
    handleCreateUser,
    handleDeactivate,
    handleActivate
  } = useUserManagement(token, user?._id);

  async function handleSubmit(data) {
    const created = await handleCreateUser(data);

    if (created) {
      setShowForm(false);
    }
  }

  function openResetForm(selectedUser) {
    setSelectedUser(selectedUser);
    setNewPassword("");
    setConfirmPassword("");
    setResetError("");
    setResetMessage("");
  }

  function closeResetForm() {
    setSelectedUser(null);
    setNewPassword("");
    setConfirmPassword("");
    setResetError("");
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    setResetError("");
    setResetMessage("");

    if (newPassword.length < 8) {
      setResetError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }

    setResetting(true);

    try {
      const result = await resetUserPassword(
        selectedUser._id,
        newPassword,
        token
      );

      setResetMessage(
        result.message || "User password reset successfully."
      );
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setResetError(error.message);
    } finally {
      setResetting(false);
    }
  }

  if (loading) {
    return <p className="p-3">Loading users...</p>;
  }

  return (
    <div className="container-fluid py-3">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h3>User Management</h3>
          <p className="text-muted mb-0">
            Create and manage company user accounts.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Close Form" : "Add User"}
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {showForm && (
        <UserForm
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
          loading={saving}
        />
      )}

      {selectedUser && (
        <form
          className="card p-3 mb-4"
          onSubmit={handleResetPassword}
        >
          <h5>Reset Password</h5>

          <p className="text-muted">
            Set a new password for {selectedUser.name}.
          </p>

          {resetError && (
            <div className="alert alert-danger">{resetError}</div>
          )}

          {resetMessage && (
            <div className="alert alert-success">{resetMessage}</div>
          )}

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

          <div className="mb-3">
            <label className="form-label">Confirm New Password</label>
            <input
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength="8"
              required
            />
          </div>

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={resetting}
            >
              {resetting ? "Resetting..." : "Reset Password"}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeResetForm}
              disabled={resetting}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h5 className="mb-0">Company Users ({users.length})</h5>

          <input
            type="search"
            className="form-control"
            style={{ maxWidth: "300px" }}
            placeholder="Search users..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <UserTable
          users={filteredUsers}
          currentUserId={user?._id}
          onDeactivate={handleDeactivate}
          onActivate={handleActivate}
          onResetPassword={openResetForm}
        />
      </div>
    </div>
  );
}

export default UserManagement;
