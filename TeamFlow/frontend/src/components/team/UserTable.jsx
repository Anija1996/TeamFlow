
function UserTable({
  users,
  currentUserId,
  onDeactivate,
  onActivate
}) {
  if (!users.length) {
    return (
      <div className="text-center py-5">
        <h6 className="fw-semibold mb-2">No Users Found</h6>
        <p className="text-muted mb-0">
          No users match your search.
        </p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th className="py-3">Name</th>
            <th className="py-3">Email</th>
            <th className="py-3">Role</th>
            <th className="py-3">Designation</th>
            <th className="py-3">Phone</th>
            <th className="py-3">Status</th>
            <th className="py-3">Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td className="py-3">
                <div className="d-flex align-items-center gap-2">
                  <span className="badge rounded-circle text-bg-secondary p-2 flex-shrink-0">
                    {user.name?.charAt(0).toUpperCase()}
                  </span>
                  <span className="fw-semibold">
                    {user.name}
                  </span>
                </div>
              </td>

              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.designation || "-"}</td>
              <td>{user.phone || "-"}</td>

              <td>
                <span
                  className={`badge ${
                    user.isActive
                      ? "bg-success-subtle text-success"
                      : "bg-secondary-subtle text-secondary"
                  }`}
                >
                  {user.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td>
                {user._id === currentUserId ? (
                  <span className="text-muted small">
                    Current account
                  </span>
                ) : user.isActive ? (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onDeactivate(user._id)}
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success"
                    onClick={() => onActivate(user._id)}
                  >
                    Activate
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;
