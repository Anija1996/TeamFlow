
import { useCallback, useEffect, useMemo, useState } from "react";
import useAuth from "../hooks/useAuth";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} from "../services/taskService";
import { getProjects } from "../services/projectService";
import { getProjectMembers } from "../services/memberService";
import TaskForm from "../components/tasks/TaskForm";
import TaskFilters from "../components/tasks/TaskFilters";
import KanbanBoard from "../components/tasks/KanbanBoard";
import DeleteConfirmationModal from "../components/common/DeleteConfirmationModal";

function TasksPage() {
  const { token, user } = useAuth();
  const isManager = user?.role === "Project Manager";

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [error, setError] = useState("");
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const result = await getTasks(token);
      setTasks(result.data || []);
    } catch (error) {
      setError(error.message);
    }
  }, [token]);

  const loadPage = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      if (isManager) {
        const [taskResult, projectResult] = await Promise.all([
          getTasks(token),
          getProjects(token)
        ]);

        setTasks(taskResult.data || []);
        setProjects(projectResult.data || []);
      } else {
        const taskResult = await getTasks(token);
        setTasks(taskResult.data || []);
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token, isManager]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const loadMembers = useCallback(async (projectId) => {
    setMembers([]);

    if (!projectId) return;

    try {
      const result = await getProjectMembers(projectId, token);
      setMembers(result.data || []);
    } catch (error) {
      setError(error.message);
    }
  }, [token]);

  const openForm = useCallback(async (task = null) => {
    setError("");
    setEditingTask(task);
    setMembers([]);
    setShowForm(true);

    if (task) {
      await loadMembers(task.projectId?._id || task.projectId);
    }
  }, [loadMembers]);

  const closeForm = useCallback(() => {
    setShowForm(false);
    setEditingTask(null);
    setMembers([]);
  }, []);

  const handleSave = useCallback(async (data) => {
    setSaving(true);
    setError("");

    try {
      if (editingTask) {
        await updateTask(editingTask._id, data, token);
      } else {
        await createTask(data, token);
      }

      closeForm();
      await loadTasks();
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }, [editingTask, token, closeForm, loadTasks]);

  const handleDelete = useCallback((taskId) => {
    setTaskToDelete(taskId);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!taskToDelete) return;

    setDeleting(true);
    setError("");

    try {
      await deleteTask(taskToDelete, token);
      setTaskToDelete(null);
      await loadTasks();
    } catch (error) {
      setError(error.message);
    } finally {
      setDeleting(false);
    }
  }, [taskToDelete, token, loadTasks]);

  const handleStatusChange = useCallback(async (taskId, newStatus) => {
    setError("");
    setUpdatingTaskId(taskId);

    try {
      await updateTask(taskId, { status: newStatus }, token);
      await loadTasks();
    } catch (error) {
      setError(error.message);
    } finally {
      setUpdatingTaskId(null);
    }
  }, [token, loadTasks]);

  const filteredTasks = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const projectName = task.projectId?.projectName || "";
      const assigneeName = task.assignedTo?.name || "";

      const matchesSearch =
        !searchText ||
        [
          task.title,
          projectName,
          assigneeName,
          task.status,
          task.priority
        ].some((value) =>
          String(value || "").toLowerCase().includes(searchText)
        );

      const matchesStatus = !status || task.status === status;
      const matchesPriority = !priority || task.priority === priority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, status, priority]);

  if (loading) return <p className="p-3">Loading tasks...</p>;

  return (
    <div className="container-fluid py-4 px-3">
      <div className="dashboard-panel shadow-lg p-4">

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-semibold mb-1">Tasks</h5>
            <p className="dashboard-muted mb-0">
              View and manage project tasks.
            </p>
          </div>

          {isManager && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => openForm()}
            >
              <i className="bi bi-plus-circle me-1"></i>
              Create Task
            </button>
          )}
        </div>

        <hr className="my-3" />

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {showForm && isManager && (
          <TaskForm
            projects={projects}
            members={members}
            initialData={editingTask}
            onProjectChange={loadMembers}
            onSubmit={handleSave}
            onCancel={closeForm}
            loading={saving}
          />
        )}

        <TaskFilters
          search={search}
          status={status}
          priority={priority}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onPriorityChange={setPriority}
        />

        <KanbanBoard
          tasks={filteredTasks}
          role={user?.role}
          onStatusChange={handleStatusChange}
          updatingTaskId={updatingTaskId}
          onDelete={handleDelete}
        />

      </div>

      <DeleteConfirmationModal
        show={Boolean(taskToDelete)}
        title="Delete Task?"
        message="Are you sure you want to delete this task? This action cannot be undone."
        onCancel={() => setTaskToDelete(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        confirmText="Delete Task"
      />
    </div>
  );
}

export default TasksPage;
