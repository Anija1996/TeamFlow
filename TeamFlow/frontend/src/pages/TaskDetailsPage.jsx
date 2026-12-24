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
import DetailsPanel from "../components/common/DetailsPanel";
import { formatDisplayDate } from "../utils/dateUtils";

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
      ["Project Manager", task.projectId?.projectManager?.name || "-"],
      ["Assigned To", task.assignedTo?.name || "Unassigned"],
      ["Start Date", formatDisplayDate(task.projectId?.startDate)],
      ["Priority", task.priority || "-"],
      ["Current Deadline", formatDisplayDate(task.currentDeadline)]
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
        <DetailsPanel
          title={task.title}
          titleClassName="page-heading fw-bold fs-2 mb-0 text-break"
          paddingClassName="p-4 p-md-5"
          status={task.status}
          description={task.description}
          details={details}
          canEdit={isManager}
          onEdit={handleEdit}
          editButtonText="Edit Task"
          editDisabled={saving}
        />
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
