
import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import {
  getProjects,
  createProject,
  deleteProject
} from "../services/projectService";
import ProjectCard from "../components/Projects/ProjectCard";
import ProjectForm from "../components/Projects/ProjectForm";
import DeleteConfirmationModal from "../components/common/DeleteConfirmationModal";

function ProjectsPage() {
  const { token, user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isManager = user?.role === "Project Manager";

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getProjects(token, search);
      setProjects(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token, search]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleCreate = async (data) => {
    setSaving(true);
    setError("");

    try {
      await createProject(data, token);
      setShowForm(false);
      await loadProjects();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (project) => {
    setProjectToDelete(project);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;

    setDeleting(true);
    setError("");

    try {
      await deleteProject(projectToDelete._id, token);
      setProjectToDelete(null);
      await loadProjects();
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container-fluid py-4 px-3">
      <div className="dashboard-panel shadow-lg p-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-semibold mb-1">Projects</h5>
            <p className="dashboard-muted mb-0">
              View and manage your projects.
            </p>
          </div>

          {isManager && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setShowForm(!showForm)}
            >
              <i className="bi bi-plus-circle me-1"></i>
              {showForm ? "Close" : "Create Project"}
            </button>
          )}
        </div>

        <hr className="my-3" />

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {showForm && (
          <ProjectForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            loading={saving}
          />
        )}

        <div className="mb-4">
          <label
            htmlFor="projectSearch"
            className="form-label fw-semibold"
          >
            Search Projects
          </label>

          <div className="input-group">
            <input
              id="projectSearch"
              type="search"
              className="form-control"
              placeholder="Search projects..."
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
          <h6 className="fw-semibold mb-0">Project List</h6>

          {!loading && (
            <span className="text-muted small">
              {projects.length} {projects.length === 1 ? "Project" : "Projects"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div
              className="spinner-border spinner-border-sm text-secondary"
              role="status"
            >
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="dashboard-muted mt-2 mb-0">
              Loading projects...
            </p>
          </div>
        ) : projects.length > 0 ? (
          <div className="row g-3">
            {projects.map((project) => (
              <div
                className="col-12 col-md-6 col-xl-4"
                key={project._id}
              >
                <ProjectCard
                  project={project}
                  isManager={isManager}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-5">
            <i className="bi bi-folder2-open fs-1 text-muted"></i>

            <h6 className="fw-semibold mt-3">
              No Projects Found
            </h6>

            <p className="dashboard-muted mb-0">
              {search
                ? "No projects match your search."
                : "There are currently no projects to display."}
            </p>
          </div>
        )}
      </div>

      <DeleteConfirmationModal
        show={Boolean(projectToDelete)}
        title="Delete Project?"
        message={
          <>
            Are you sure you want to delete{" "}
            <strong>{projectToDelete?.projectName}</strong>?
            Its tasks and team assignments will also be deleted.
          </>
        }
        onCancel={() => setProjectToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        confirmText="Delete Project"
      />
    </div>
  );
}

export default ProjectsPage;
