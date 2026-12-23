import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getMyActivities } from "../services/activityLogService";
import { formatDisplayDateTime } from "../utils/dateUtils";

function ActivityHistoryPage() {
  const { token } = useAuth();

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadActivities = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getMyActivities(token);
        setActivities(result.data || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadActivities();
  }, [token]);

  return (
    <div className="container-fluid py-4 px-3">
      <div className="mb-4">
        <h3 className="fw-bold text-white mb-1">
          Activity History
        </h3>

        <p className="text-secondary mb-0">
          View important project and task activities.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card bg-dark text-light border-secondary shadow-lg p-4 text-center">
          <p className="text-secondary mb-0">
            Loading activity history...
          </p>
        </div>
      ) : activities.length > 0 ? (
        <div className="card bg-dark text-light border-secondary shadow-lg p-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h5 className="fw-semibold mb-0">
              Recent Activities
            </h5>

            <small className="text-secondary">
              {activities.length} activities
            </small>
          </div>

          {activities.map((activity) => (
            <div
              key={activity._id}
              className="border-bottom border-secondary py-3"
            >
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <span className="badge bg-secondary text-uppercase">
                  {activity.activityType.replaceAll("_", " ")}
                </span>

                <small className="text-secondary">
                  {formatDisplayDateTime(activity.createdAt)}
                </small>
              </div>

              <p className="mb-2 mt-3">
                {activity.description}
              </p>

              <div className="d-flex flex-wrap gap-3">
                <small className="text-secondary">
                  <strong>Project:</strong>{" "}
                  {activity.projectId?.projectName || "Deleted project"}
                </small>

                {activity.taskId?.title && (
                  <small className="text-secondary">
                    <strong>Task:</strong>{" "}
                    {activity.taskId.title}
                  </small>
                )}

                <small className="text-secondary">
                  <strong>By:</strong>{" "}
                  {activity.performedBy?.name || "Unknown"}
                </small>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card bg-dark text-light border-secondary shadow-lg p-4 text-center">
          <h5 className="fw-semibold mb-2">
            No Activity Found
          </h5>

          <p className="text-secondary mb-0">
            No activity history is available.
          </p>
        </div>
      )}
    </div>
  );
}

export default ActivityHistoryPage;