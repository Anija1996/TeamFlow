
import { useState } from "react";
import useAuth from "../hooks/useAuth";
import useUserManagement from "../hooks/useUserManagement";
import UserForm from "../components/team/UserForm";
import UserTable from "../components/team/UserTable";

function UserManagementPage() {
  const { token, user } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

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

  async function handleConfirmAction() {
    if (!selectedAction || actionLoading) {
      return;
    }

    setActionLoading(true);

    try {
      if (selectedAction.type === "deactivate") {
        await handleDeactivate(selectedAction.userId);
      } else {
        await handleActivate(selectedAction.userId);
      }

      setSelectedAction(null);
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div className="container-fluid py-4 px-3">
      <div className="dashboard-panel shadow-lg p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h1 className="fw-semibold mb-1">
              User Management
            </h1>

            <p className="dashboard-muted mb-0">
              Create and manage company user accounts.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setShowForm(!showForm)}
          >
            <i className="bi bi-person-plus me-1"></i>
            {showForm ? "Close" : "Add User"}
          </button>
        </div>

        <hr className="my-3" />

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="alert alert-success" role="alert">
            {message}
          </div>
        )}

        {showForm && (
          <UserForm
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
            loading={saving}
          />
        )}

        <div className="mb-4">
          <label
            htmlFor="userSearch"
            className="form-label fw-semibold"
          >
            Search Users
          </label>

          <div className="input-group">
            <input
              id="userSearch"
              type="search"
              className="form-control"
              placeholder="Search users..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-semibold mb-0">
            Company Users
          </h6>

          {!loading && (
            <span className="text-muted small">
              {users.length} {users.length === 1 ? "User" : "Users"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div
              className="spinner-border spinner-border-sm text-secondary"
              role="status"
            >
              <span className="visually-hidden">
                Loading...
              </span>
            </div>

            <p className="dashboard-muted mt-2 mb-0">
              Loading users...
            </p>
          </div>
        ) : (
          <UserTable
            users={filteredUsers}
            currentUserId={user?._id}
            onDeactivate={(userId) =>
              setSelectedAction({
                type: "deactivate",
                userId
              })
            }
            onActivate={(userId) =>
              setSelectedAction({
                type: "activate",
                userId
              })
            }
          />
        )}
      </div>

      {selectedAction && (
        <>
          <div className="modal-backdrop fade show"></div>

          <div
            className="modal d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    Confirm{" "}
                    {selectedAction.type === "deactivate"
                      ? "Deactivation"
                      : "Activation"}
                  </h5>

                  <button
                    type="button"
                    className="btn-close"
                    disabled={actionLoading}
                    onClick={() => setSelectedAction(null)}
                  ></button>
                </div>

                <div className="modal-body">
                  Are you sure you want to{" "}
                  {selectedAction.type === "deactivate"
                    ? "deactivate"
                    : "activate"}{" "}
                  this user?
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={actionLoading}
                    onClick={() => setSelectedAction(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className={`btn ${
                      selectedAction.type === "deactivate"
                        ? "btn-danger"
                        : "btn-success"
                    }`}
                    disabled={actionLoading}
                    onClick={handleConfirmAction}
                  >
                    {actionLoading ? "Please wait..." : "Confirm"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default UserManagementPage;
