
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  getTaskById,
  updateTask
} from "../services/taskService";
import { getProjects } from "../services/projectService";
import { getProjectMembers } from "../services/memberService";
import useTaskComments from "../hooks/useTaskComments";
import TaskComments from "../components/tasks/TaskComments";
import TaskForm from "../components/tasks/TaskForm";

function TaskDetailsPage() {
  const { id } = useParams();
  const { token, user } = useAuth();

  const [task, setTask] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const isManager = user?.role === "Project Manager";

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getTaskById(id, token);
      setTask(result.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const commentData = useTaskComments(task?._id, token, user);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "-";

  const handleEdit = async () => {
    setError("");

    try {
      const projectResult = await getProjects(token);
      setProjects(projectResult.data || []);

      const projectId = task.projectId?._id || task.projectId;
      const memberResult = await getProjectMembers(projectId, token);
      setMembers(memberResult.data || []);

      setEditing(true);
    } catch (error) {
      setError(error.message);
    }
  };

  const handleUpdate = async (data) => {
    setSaving(true);
    setError("");

    try {
      await updateTask(id, data, token);
      await loadTask();
      setEditing(false);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-4">Loading task details...</p>;
  }

  if (!task) {
    return (
      <div className="container-fluid py-4 px-3">
        <div className="alert alert-danger">
          {error || "Task not found."}
        </div>

        <Link to="/tasks" className="btn btn-secondary">
          Back to Tasks
        </Link>
      </div>
    );
  }

  const details = [
    ["Project", task.projectId?.projectName || "-"],
    ["Assigned To", task.assignedTo?.name || "Unassigned"],
    ["Priority", task.priority || "-"],
    ["Original Deadline", formatDate(task.originalDeadline)],
    ["Current Deadline", formatDate(task.currentDeadline)]
  ];

  return (
    <div className="container-fluid py-4 px-3">
      <Link to="/tasks" className="btn btn-outline-secondary mb-3">
        Back to Tasks
      </Link>

      {error && <div className="alert alert-danger">{error}</div>}

      {editing ? (
        <TaskForm
          projects={projects}
          members={members}
          initialData={task}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
          loading={saving}
        />
      ) : (
        <div className="dashboard-panel shadow-lg p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <h5 className="fw-semibold text-primary mb-0 text-break">
              {task.title}
            </h5>

            <span className="badge bg-secondary align-self-start">
              {task.status}
            </span>
          </div>

          <hr className="my-3" />

          <p className="dashboard-muted mb-3">
            {task.description || "No description provided."}
          </p>

          <h6 className="fw-semibold mb-3">Task Details</h6>

          <div className="row g-3">
            {details.map(([label, value]) => (
              <div className="col-12 col-md-6" key={label}>
                <p className="dashboard-muted small mb-1">
                  {label}
                </p>

                <p className="fw-semibold mb-0 text-break">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {isManager && (
            <>
              <hr className="my-3" />

              <div className="d-flex flex-wrap gap-2">
                <button
                  className="btn btn-primary"
                  onClick={handleEdit}
                  disabled={saving}
                >
                  Edit Task
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {!editing && (
        <TaskComments
          {...commentData}
          onAdd={commentData.handleAddComment}
          onEdit={commentData.handleEditComment}
          onDelete={commentData.handleDeleteComment}
        />
      )}
    </div>
  );
}

export default TaskDetailsPage;
