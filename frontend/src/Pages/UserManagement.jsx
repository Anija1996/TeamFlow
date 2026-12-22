import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import {
  getUsers,
  createUser,
  deactivateUser
} from "../services/userService";
import UserForm from "../components/team/UserForm";
import UserTable from "../components/team/UserTable";

function UserManagement() {
  const { token, user } = useAuth();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      const result = await getUsers(token);
      setUsers(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [token]);

  const handleCreateUser = async (data) => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const result = await createUser(data, token);

      setMessage(result.message || "User created successfully.");
      setShowForm(false);
      await loadUsers();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this user?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const result = await deactivateUser(userId, token);

      setMessage(result.message || "User deactivated successfully.");
      await loadUsers();
    } catch (error) {
      setError(error.message);
    }
  };

  const filteredUsers = users.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(searchText) ||
      item.email?.toLowerCase().includes(searchText) ||
      item.role?.toLowerCase().includes(searchText) ||
      item.designation?.toLowerCase().includes(searchText)
    );
  });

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
          className="btn btn-primary"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setMessage("");
          }}
        >
          {showForm ? "Close Form" : "Add User"}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {showForm && (
        <UserForm
          onSubmit={handleCreateUser}
          onCancel={() => setShowForm(false)}
          loading={saving}
        />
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
        />
      </div>
    </div>
  );
}

export default UserManagement;