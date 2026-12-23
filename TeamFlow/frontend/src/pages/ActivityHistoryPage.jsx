
import { useCallback, useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getMyActivities } from "../services/activityLogService";

function ActivityHistoryPage() {
  const { token } = useAuth();

  const [activities, setActivities] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getMyActivities(token);

      const allActivities = (result.data || []).map((activity) => ({
        ...activity,
        projectName:
          activity.projectId?.projectName || "Deleted project"
      }));

      setActivities(allActivities);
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

  const filteredActivities = activities.filter((activity) =>
    activity.projectName.toLowerCase().includes(search.trim().toLowerCase())
  );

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
      placeholder="Search projects..."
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
                  <strong>By:</strong> {activity.performedBy?.name || "Unknown"}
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
            {search.trim()
              ? "No activities found for this project."
              : "No activity history available."}
          </p>
        </div>
      )}
    </div>
  );
}

export default ActivityHistoryPage;
