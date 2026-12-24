
import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import {
  getProjects,
  createProject,
  deleteProject
} from "../services/projectService";
import ProjectCard from "../components/Projects/ProjectCard";
import ProjectForm from "../components/Projects/ProjectForm";
import ConfirmationModal from "../components/common/ConfirmationModal";
import SearchBar from "../components/common/SearchBar";
import { isDateOverdue } from "../utils/dateUtils";

const statuses = ["To Do", "In Progress", "Completed"];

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
      const result = await getProjects(token);
      setProjects(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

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

  const filteredProjects = projects.filter((project) =>
    project.projectName.toLowerCase().includes(search.trim().toLowerCase())
  );

  const overdueProjects = filteredProjects.filter(
    (project) =>
      project.status !== "Completed" &&
      isDateOverdue(project.currentDeadline)
  );

  return (
    <div className="container-fluid py-4 px-3">
      <div className="dashboard-panel shadow-lg p-4 p-md-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div className="mb-4">
            <h3 className="page-heading fw-bold mb-1">Projects</h3>
            <p className="text-muted mb-0">
              View and Manage Your Projects.
            </p>
          </div>

          {isManager && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? (
                <i className="bi bi-x-lg me-1"></i>
              ) : (
                <i className="bi bi-plus-circle me-1"></i>
              )}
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

        <div className="row g-3 mb-4 align-items-end">
          <div className="col-12 col-md-10">
            <SearchBar
              id="projectSearch"
              label="Search Projects"
              placeholder="Search projects..."
              value={search}
              onChange={setSearch}
            />
          </div>

          <div className="col-12 col-md-2">
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="page-heading fw-bold mb-0">
            Kanban Board
          </h5>

          {!loading && (
            <span className="text-muted small">
              {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "Project" : "Projects"}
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
        ) : (
          <div className="row g-3">
            {statuses.map((status) => {
              const columnProjects = filteredProjects.filter(
                (project) =>
                  project.status === status &&
                  !(
                    project.status !== "Completed" &&
                    isDateOverdue(project.currentDeadline)
                  )
              );

              return (
                <div className="col-12 col-md-6" key={status}>
                  <div className="card shadow-sm kanban-column overflow-hidden">
                    <div className="card-body d-flex flex-column overflow-hidden">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="fw-semibold mb-0">
                          {status}
                        </h6>

                        <span className="badge bg-secondary">
                          {columnProjects.length}
                        </span>
                      </div>

                      {columnProjects.length === 0 ? (
                        <p className="text-muted small mb-0">
                          No projects in this column.
                        </p>
                      ) : (
                        <div className="kanban-project-list d-flex flex-column flex-grow-1 overflow-auto gap-3">
                          {columnProjects.map((project) => (
                            <ProjectCard
                              key={project._id}
                              project={project}
                              isManager={isManager}
                              onDelete={handleDelete}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="col-12 col-md-6">
              <div className="card shadow-sm kanban-column overflow-hidden">
                <div className="card-body d-flex flex-column overflow-hidden">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-semibold mb-0 text-danger">
                      Overdue
                    </h6>

                    <span className="badge bg-danger">
                      {overdueProjects.length}
                    </span>
                  </div>

                  {overdueProjects.length === 0 ? (
                    <p className="text-muted small mb-0">
                      No overdue projects.
                    </p>
                  ) : (
                    <div className="kanban-project-list d-flex flex-column flex-grow-1 overflow-auto gap-3">
                      {overdueProjects.map((project) => (
                        <ProjectCard
                          key={project._id}
                          project={project}
                          isManager={isManager}
                          onDelete={handleDelete}
                          isOverdue
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmationModal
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
        loadingText="Deleting..."
      />
    </div>
  );
}

export default ProjectsPage;
