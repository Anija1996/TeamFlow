import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  getProjectById,
  updateProject,
  deleteProject
} from "../services/projectService";
import { getProjectMembers } from "../services/memberService";
import ProjectMembers from "../components/Projects/ProjectMembers";
import ProjectForm from "../components/Projects/ProjectForm";

function ProjectDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProject = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getProjectById(id, token);
        setProject(result.data);

        if (user?.role !== "Team Member") {
          const memberResult = await getProjectMembers(id, token);
          setMembers(memberResult.data || []);
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [id, token, user?.role]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
  };

  const handleUpdateProject = async (data) => {
    setSaving(true);
    setError("");

    try {
      await updateProject(id, data, token);

      const result = await getProjectById(id, token);
      setProject(result.data);
      setEditing(false);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project? Its tasks and team assignments will also be deleted."
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");

    try {
      await deleteProject(id, token);
      navigate("/projects", { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-3">Loading project details...</p>;
  }

  if (error && !project) {
    return (
      <div className="container-fluid py-3">
        <div className="alert alert-danger">{error}</div>
        <Link to="/projects" className="btn btn-secondary">
          Back to Projects
        </Link>
      </div>
    );
  }

  if (!project) {
    return <p className="p-3">Project not found.</p>;
  }

  return (
    <div className="container-fluid py-3">
      <Link to="/projects" className="btn btn-outline-secondary mb-3">
        Back to Projects
      </Link>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {editing ? (
        <ProjectForm
          initialData={project}
          isEditing
          onSubmit={handleUpdateProject}
          onCancel={() => setEditing(false)}
          loading={saving}
        />
      ) : (
        <div className="card p-4 mb-4">
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <h3>{project.projectName}</h3>

            <span className="badge bg-secondary align-self-start">
              {project.status}
            </span>
          </div>

          <p className="text-muted mt-2">
            {project.description || "No description provided."}
          </p>

          <hr />

          <div className="row">
            <div className="col-md-6 mb-3">
              <strong>Project Manager</strong>
              <p className="text-muted mb-0">
                {project.projectManager?.name || "-"}
              </p>
            </div>

            <div className="col-md-6 mb-3">
              <strong>Start Date</strong>
              <p className="text-muted mb-0">
                {formatDate(project.startDate)}
              </p>
            </div>

            <div className="col-md-6 mb-3">
              <strong>Original Deadline</strong>
              <p className="text-muted mb-0">
                {formatDate(project.originalDeadline)}
              </p>
            </div>

            <div className="col-md-6 mb-3">
              <strong>Current Deadline</strong>
              <p className="text-muted mb-0">
                {formatDate(project.currentDeadline)}
              </p>
            </div>
          </div>

          {user?.role === "Project Manager" && (
            <div className="d-flex gap-2 mt-3">
              <button
                className="btn btn-primary"
                onClick={() => setEditing(true)}
                disabled={saving}
              >
                Edit Project
              </button>

              <button
                className="btn btn-danger"
                onClick={handleDeleteProject}
                disabled={saving}
              >
                {saving ? "Please wait..." : "Delete Project"}
              </button>
            </div>
          )}
        </div>
      )}

      {user?.role !== "Team Member" && !editing && (
        <div className="card p-4">
          <h5 className="mb-3">Project Team</h5>
          <ProjectMembers members={members} />
        </div>
      )}
    </div>
  );
}

export default ProjectDetailsPage;