
import { Link } from "react-router-dom";

function ProjectCard({ project }) {
  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  return (
    <Link
      to={`/projects/${project._id}`}
      className="text-decoration-none text-reset"
    >
      <div className="card h-100 shadow-sm p-3">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h6 className="fw-semibold mb-0">
            {project.projectName}
          </h6>

          <span className="badge bg-secondary">
            {project.status}
          </span>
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

        <div className="text-primary small fw-semibold mt-3">
          View Project Details
          <i className="bi bi-arrow-right ms-2"></i>
        </div>
      </div>
    </Link>
  );
}

export default ProjectCard;
