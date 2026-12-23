
import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getMyActivities } from "../services/activityLogService";
import { getProjects } from "../services/projectService";
import { getTasks } from "../services/taskService";

function ActivityHistoryPage() {
  const { token, user } = useAuth();

  const [activities, setActivities] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [activityResult, projectResult, taskResult] =
        await Promise.all([
          getMyActivities(token),
          getProjects(token),
          getTasks(token)
        ]);

      const allActivities = (activityResult.data || []).map((activity) => ({
        ...activity,
        projectName:
          activity.projectId?.projectName || "Deleted project",
        taskTitle: activity.taskId?.title || ""
      }));

      setActivities(allActivities);
      setProjects(projectResult.data || []);
      setTasks(taskResult.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN");
  }

  const searchText = search.trim().toLowerCase();

  const filteredActivities = activities.filter((activity) => {
    if (!searchText) {
      return true;
    }

    const matchingTasks = tasks.filter((task) =>
      (task.title || "").toLowerCase().includes(searchText)
    );

    const matchingTaskIds = new Set(
      matchingTasks.map((task) => task._id)
    );

    const activityTaskId =
      activity.taskId?._id || activity.taskId;

    if (user?.role === "Team Member") {
      return matchingTaskIds.has(activityTaskId);
    }

    const matchingProjects = projects.filter((project) =>
      (project.projectName || "").toLowerCase().includes(searchText)
    );

    const matchingProjectIds = new Set(
      matchingProjects.map((project) => project._id)
    );

    const activityProjectId =
      activity.projectId?._id || activity.projectId;

    return (
      matchingProjectIds.has(activityProjectId) ||
      matchingTaskIds.has(activityTaskId)
    );
  });

  const searchPlaceholder =
    user?.role === "Team Member"
      ? "Search tasks..."
      : "Search projects or tasks...";

  return (
    <div className="container-fluid py-4 px-3">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Activity History</h3>
        <p className="text-muted mb-0">
          View project and task activities.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="row mb-4">
        <div className="col-12 col-md-6 col-lg-4">
          <input
            type="text"
            className="form-control"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="dashboard-panel shadow-lg p-4 text-center">
          <p className="text-muted mb-0">
            Loading activity history...
          </p>
        </div>
      ) : filteredActivities.length > 0 ? (
        <div className="dashboard-panel shadow-lg p-4">
          <h5 className="fw-semibold mb-3">
            Recent Activities
          </h5>

          {filteredActivities.map((activity) => (
            <div
              key={activity._id}
              className="border-bottom py-3"
            >
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <strong className="text-capitalize">
                  {activity.activityType.replaceAll("_", " ")}
                </strong>

                <small className="text-muted">
                  {formatDate(activity.createdAt)}
                </small>
              </div>

              <p className="mb-2 mt-2">
                {activity.description}
              </p>

              <div className="d-flex justify-content-between flex-wrap gap-2">
                <small className="text-muted">
                  <strong>Project:</strong> {activity.projectName}
                </small>

                <small className="text-muted">
                  <strong>Task:</strong> {activity.taskTitle || "—"}
                </small>

                <small className="text-muted">
                  <strong>By:</strong>{" "}
                  {activity.performedBy?.name || "Unknown"}
                </small>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="dashboard-panel shadow-lg p-4 text-center">
          <h5 className="fw-semibold mb-2">
            No Activity Found
          </h5>

          <p className="text-muted mb-0">
            {searchText
              ? "No activities found matching your search."
              : "No activity history available."}
          </p>
        </div>
      )}
    </div>
  );
}

export default ActivityHistoryPage;
