import { Link } from "react-router-dom";
import { formatDisplayDate } from "../../utils/dateUtils";

function ProjectCard({ project, isManager, onDelete, isOverdue = false }) {
  return (
    <div
      className={`card project-card h-100 shadow p-3 border border-secondary-subtle d-flex flex-column ${
        isOverdue ? "opacity-50" : ""
      }`}
    >
      <div className="d-flex justify-content-between align-items-start gap-2">
        <h6 className="fw-semibold mb-0 text-break">
          {project.projectName}
        </h6>

        {isOverdue && (
          <span className="badge bg-danger">Overdue</span>
        )}
      </div>

      <p className="small mt-2 mb-2">
        <strong>Project Manager:</strong>{" "}
        {project.projectManager?.name || "-"}
      </p>

      <p className="dashboard-muted small mt-3 mb-3">
        {project.description || "No description provided."}
      </p>

      <div className="mt-auto">
        <hr className="my-2" />

        <p className="small mb-2">
          <strong>Start Date:</strong>{" "}
          {formatDisplayDate(project.startDate)}
        </p>

        <p className="small mb-0">
          <strong>Deadline:</strong>{" "}
          {formatDisplayDate(project.currentDeadline)}
        </p>
      </div>

      {!isOverdue && (
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
          <Link
            to={`/projects/${project._id}`}
            className="text-primary small fw-semibold text-decoration-none"
          >
            View Project Details
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>

          {isManager && (
            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() => onDelete(project)}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default ProjectCard;
