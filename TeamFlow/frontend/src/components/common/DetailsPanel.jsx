
function DetailsPanel({
  title,
  titleClassName = "fw-semibold mb-0 text-break",
  status,
  showStatus = true,
  overdue = false,
  description,
  details,
  canEdit = false,
  onEdit,
  editButtonText = "Edit",
  editDisabled = false,
  paddingClassName = "p-4"
}) {
  return (
    <div className={`dashboard-panel shadow-lg ${paddingClassName} mb-4`}>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 className={titleClassName}>
          {title}
        </h5>

        <div className="d-flex flex-wrap gap-1">
          {showStatus && status && (
            <span className="badge bg-secondary">
              {status}
            </span>
          )}

          {overdue && (
            <span className="badge bg-danger">
              Overdue
            </span>
          )}
        </div>
      </div>

      <hr className="my-3" />

      <h6 className="fw-semibold mb-2">Description</h6>

      <p className="text-dark fs-6 mb-3">
        {description || "No description provided."}
      </p>

      <h6 className="fw-semibold mb-3">Details</h6>

      <div className="row g-3">
        {details.map(([label, value]) => (
            <div
                className={
                    label === "Project Manager"
                    ? "col-12"
                    : "col-12 col-md-6"
                }
                key={label}
            >
            <p className="dashboard-muted small mb-1">
              {label}
            </p>

            <p className="fw-semibold mb-0 text-break">
              {value}
            </p>
          </div>
        ))}
      </div>

      {canEdit && (
        <>
          <hr className="my-3" />

          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn btn-primary"
              onClick={onEdit}
              disabled={editDisabled}
            >
              {editButtonText}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default DetailsPanel;
