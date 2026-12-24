
import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getMyActivities } from "../services/activityLogService";
import { formatDisplayDateTime } from "../utils/dateUtils";

function ActivityHistoryPage() {
  const { token } = useAuth();

  const [activities, setActivities] = useState([]);
  const [search, setSearch] = useState("");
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

  const filteredActivities = activities.filter((activity) =>
    activity.activityType.toLowerCase().includes(search.toLowerCase()) ||
    activity.description.toLowerCase().includes(search.toLowerCase()) ||
    activity.taskId?.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container-fluid py-4 px-3">
      <div className="dashboard-panel shadow-lg p-4 p-md-5">
        <div className="mb-4">
          <h3 className="page-heading fw-bold mb-1">
            Activity History
          </h3>

          <p className="text-muted mb-0">
            View important project and task activities.
          </p>
        </div>

        <hr className="my-3" />

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="input-group mb-4">
            <input
              type="text"
              className="form-control"
              placeholder="Search by activity or task..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border spinner-border-sm text-secondary"
              role="status"
            >
              <span className="visually-hidden">Loading...</span>
            </div>

            <p className="dashboard-muted mt-2 mb-0">
              Loading activity history...
            </p>
          </div>
        ) : filteredActivities.length > 0 ? (
          <div className="card shadow-sm p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <h5 className="fw-semibold mb-0">
                Recent Activities
              </h5>

              <small className="text-muted">
                {filteredActivities.length} activities
              </small>
            </div>

            {filteredActivities.map((activity) => (
              <div
                key={activity._id}
                className="border-bottom border-2 border-secondary py-3"
              >
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                  <span className="badge bg-secondary text-uppercase">
                    {activity.activityType.replaceAll("_", " ")}
                  </span>

                  <small className="text-muted">
                    {formatDisplayDateTime(activity.createdAt)}
                  </small>
                </div>

                <p className="mb-2 mt-3">
                  {activity.description}
                </p>

                <small className="text-muted">
                  <strong>Project:</strong>{" "}
                  {activity.projectId?.projectName || "Deleted project"}
                </small>
              </div>
            ))}
          </div>
        ) : (
          <div className="card shadow-sm p-4 text-center">
            <h5 className="fw-semibold mb-2">
              {search ? "No Matching Activities" : "No Activity Found"}
            </h5>

            <p className="text-muted mb-0">
              {search
                ? "Try searching with a different activity or task name."
                : "No activity history is available."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ActivityHistoryPage;
