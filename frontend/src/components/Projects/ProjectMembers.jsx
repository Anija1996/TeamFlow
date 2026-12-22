
function ProjectMembers({ members }) {
  if (!members.length) {
    return (
      <p className="text-muted">
        No team members are assigned to this project yet.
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
            <th>Designation</th>
            <th>Assigned Date</th>
          </tr>
        </thead>

        <tbody>
          {members.map((member) => (
            <tr key={member._id}>
              <td>{member.userId?.name || "-"}</td>
              <td>{member.userId?.email || "-"}</td>
              <td>{member.userId?.designation || "-"}</td>
              <td>
                {member.assignedAt
                  ? new Date(member.assignedAt).toLocaleDateString("en-IN")
                  : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ProjectMembers;
