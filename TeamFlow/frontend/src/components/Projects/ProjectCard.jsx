
import { Link } from "react-router-dom";

function ProjectCard({ project, isManager, onDelete }) {
  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  return (
    <div className="card h-100 shadow-sm p-3">
      <div className="d-flex justify-content-between align-items-start gap-2">
        <h6 className="fw-semibold mb-0 text-break">
          {project.projectName}
        </h6>

        {project.status !== "Not Started" && (
          <span className="badge bg-secondary">
            {project.status}
          </span>
        )}
      </div>

      <p className="dashboard-muted small mt-3 mb-3">
        {project.description || "No description provided."}
      </p>

      <hr className="my-2" />

      <div className="mt-auto">
        <p className="small mb-2">
          <strong>Project Manager:</strong>{" "}
          {project.projectManager?.name || "-"}
        </p>

        <p className="small mb-2">
          <strong>Start Date:</strong>{" "}
          {formatDate(project.startDate)}
        </p>

        <p className="small mb-0">
          <strong>Deadline:</strong>{" "}
          {formatDate(project.currentDeadline)}
        </p>
      </div>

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
    </div>
  );
}

export default ProjectCard;
