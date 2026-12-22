import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getTasks } from "../services/taskService";
import TaskComments from "../components/tasks/TaskComments";

function TaskDetailsPage() {
  const { id } = useParams();
  const { token } = useAuth();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTask = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getTasks(token);
        const foundTask = (result.data || []).find(
          (item) => item._id === id
        );

        if (!foundTask) {
          setError("Task not found or you do not have access to it.");
        } else {
          setTask(foundTask);
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadTask();
  }, [id, token]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN");
  };

  if (loading) {
    return <p className="p-3">Loading task details...</p>;
  }

  if (error || !task) {
    return (
      <div className="container-fluid py-3">
        <div className="alert alert-danger">
          {error || "Task not found."}
        </div>

        <Link to="/tasks" className="btn btn-secondary">
          Back to Tasks
        </Link>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3">
      <Link to="/tasks" className="btn btn-outline-secondary mb-3">
        Back to Tasks
      </Link>

      <div className="card p-4">
        <div className="d-flex justify-content-between flex-wrap gap-2">
          <h3>{task.title}</h3>

          <span className="badge bg-secondary align-self-start">
            {task.status}
          </span>
        </div>

        <p className="text-muted mt-2">
          {task.description || "No description provided."}
        </p>

        <hr />

        <div className="row">
          <div className="col-md-6 mb-3">
            <strong>Project</strong>
            <p className="text-muted mb-0">
              {task.projectId?.projectName || "-"}
            </p>
          </div>

          <div className="col-md-6 mb-3">
            <strong>Assigned To</strong>
            <p className="text-muted mb-0">
              {task.assignedTo?.name || "Unassigned"}
            </p>
          </div>

          <div className="col-md-6 mb-3">
            <strong>Priority</strong>
            <p className="text-muted mb-0">{task.priority}</p>
          </div>

          <div className="col-md-6 mb-3">
            <strong>Original Deadline</strong>
            <p className="text-muted mb-0">
              {formatDate(task.originalDeadline)}
            </p>
          </div>

          <div className="col-md-6 mb-3">
            <strong>Current Deadline</strong>
            <p className="text-muted mb-0">
              {formatDate(task.currentDeadline)}
            </p>
          </div>
        </div>
      </div>

      <TaskComments taskId={task._id} />
    </div>
  );
}

export default TaskDetailsPage;