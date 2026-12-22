import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getTasks, createTask, updateTask, deleteTask } from "../services/taskService";
import { getProjects } from "../services/projectService";
import { getProjectMembers } from "../services/memberService";
import TaskForm from "../components/tasks/TaskForm";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskTable from "../components/tasks/TaskTable";

function TasksPage() {
  const { token, user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");

  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      const result = await getTasks(token);
      setTasks(result.data || []);
    } catch (error) {
      setError(error.message);
    }
  }, [token]);

  const loadProjects = useCallback(async () => {
    if (user?.role !== "Project Manager") return;

    try {
      const result = await getProjects(token);
      setProjects(result.data || []);
    } catch (error) {
      setError(error.message);
    }
  }, [token, user?.role]);

  useEffect(() => {
    const loadPage = async () => {
      setLoading(true);
      setError("");

      await Promise.all([
        loadTasks(),
        loadProjects()
      ]);

      setLoading(false);
    };

    loadPage();
  }, [loadTasks, loadProjects]);

  const loadMembers = async (projectId) => {
    setSelectedProjectId(projectId);
    setMembers([]);

    if (!projectId) return;

    try {
      const result = await getProjectMembers(projectId, token);
      setMembers(result.data || []);
    } catch (error) {
      setError(error.message);
    }
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setMembers([]);
    setSelectedProjectId("");
    setShowForm(true);
    setError("");
  };

  const openEditForm = async (task) => {
    setEditingTask(task);
    setShowForm(true);
    setError("");

    await loadMembers(task.projectId?._id || task.projectId);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTask(null);
    setMembers([]);
    setSelectedProjectId("");
  };

  const handleSaveTask = async (data) => {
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
  };

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteTask(taskId, token);
      await loadTasks();
    } catch (error) {
      setError(error.message);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setError("");

    try {
      await updateTask(taskId, { status: newStatus }, token);
      await loadTasks();
    } catch (error) {
      setError(error.message);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = !status || task.status === status;
    const matchesPriority = !priority || task.priority === priority;

    return matchesStatus && matchesPriority;
  });

  if (loading) {
    return <p className="p-3">Loading tasks...</p>;
  }

  return (
    <div className="container-fluid py-3">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h3>Tasks</h3>
          <p className="text-muted mb-0">
            View and manage project tasks.
          </p>
        </div>

        {user?.role === "Project Manager" && (
          <button
            className="btn btn-primary"
            onClick={openCreateForm}
          >
            Create Task
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {showForm && user?.role === "Project Manager" && (
        <TaskForm
          projects={projects}
          members={members}
          initialData={editingTask}
          onProjectChange={loadMembers}
          onSubmit={handleSaveTask}
          onCancel={closeForm}
          loading={saving}
        />
      )}

      <TaskFilters
        status={status}
        priority={priority}
        onStatusChange={setStatus}
        onPriorityChange={setPriority}
      />

      <TaskTable
        tasks={filteredTasks}
        role={user?.role}
        onEdit={openEditForm}
        onDelete={handleDeleteTask}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}

export default TasksPage;