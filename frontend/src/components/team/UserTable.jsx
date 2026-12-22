function UserTable({ users, currentUserId, onDeactivate, onActivate }) {
  if (!users.length) {
    return (
      <p className="text-muted">
        No users found.
      </p>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-dark table-hover align-middle">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Designation</th>
            <th>Phone</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.designation || "-"}</td>
              <td>{user.phone || "-"}</td>

              <td>
                <span
                  className={`badge ${
                    user.isActive ? "bg-success" : "bg-secondary"
                  }`}
                >
                  {user.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td>
                {user._id === currentUserId ? (
                  <span className="text-muted small">Current account</span>
                ) : user.isActive ? (
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onDeactivate(user._id)}
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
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