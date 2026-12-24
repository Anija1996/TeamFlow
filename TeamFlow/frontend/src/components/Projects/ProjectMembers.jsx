import { useState } from "react";

function ProjectMembers({
  members,
  availableMembers,
  isManager,
  onAdd,
  onRemove,
  loading
}) {
  const [selectedUser, setSelectedUser] = useState("");

  const handleAdd = () => {
    if (selectedUser) {
      onAdd(selectedUser);
      setSelectedUser("");
    }
  };

  return (
    <div>
      <h4 className="page-heading fw-bold mb-4">Team Members</h4>
        {isManager && (
          <div className="row g-2 align-items-end mb-3">
            <div className="col-12 col-md-6 col-lg-5">
              <label className="page-heading form-label fw-bold fs-5 ">Select Team Member</label>

              <select
                className="form-select"
                value={selectedUser}
                onChange={(event) => setSelectedUser(event.target.value)}
              >
                <option value="">Select a team member</option>

                {availableMembers.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name} - {user.designation}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-auto">
              <button
                className="btn btn-primary"
                onClick={handleAdd}
                disabled={!selectedUser || loading}
              >
                Add Member
              </button>
            </div>
          </div>
        )}

        {members.length === 0 ? (
          <p className="text-muted mb-0">
            No team members assigned yet.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th className="w-25 text-center">Name</th>
                  <th className="w-25 text-center">Email</th>
                  <th className="w-25 text-center">Phone Number</th>
                  <th className="w-25 text-center">Designation</th>
                  {isManager && <th>Action</th>}
                </tr>
              </thead>

              <tbody>
                {members.map((member) => (
                  <tr key={member._id}>
                    <td className="w-25 text-center">{member.userId?.name || "-"}</td>
                    <td className="w-25 text-center">{member.userId?.email || "-"}</td>
                    <td className="w-25 text-center">{member.userId?.phone || "-"}</td>
                    <td className="w-25 text-center">{member.userId?.designation || "-"}</td>
                    {isManager && (
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => onRemove(member.userId?._id)}
                          disabled={loading}
                        >
                          Remove
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </div>
  );
}

export default ProjectMembers;
