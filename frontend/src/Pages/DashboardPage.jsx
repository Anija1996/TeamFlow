
import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getDashboardData } from "../services/dashboardService";

function DashboardPage() {
  const { user, token } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboardData(token)
      .then((result) => setDashboard(result.data))
      .catch((error) => setError(error.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p className="p-4">Loading dashboard...</p>;
  if (error) return <div className="alert alert-danger m-3">{error}</div>;

  const cardSets = {
    Admin: [
      ["Total Users", dashboard.totalUsers],
      ["Active Users", dashboard.activeUsers],
      ["Inactive Users", dashboard.inactiveUsers],
      ["Total Projects", dashboard.totalProjects],
      ["Total Tasks", dashboard.totalTasks]
    ],
    "Project Manager": [
      ["Total Projects", dashboard.totalProjects],
      ["Total Tasks", dashboard.totalTasks],
      ["High Priority Tasks", dashboard.highPriorityTasks],
      ["Overdue Tasks", dashboard.overdueTasks]
    ],
    "Team Member": [
      ["Assigned Tasks", dashboard.totalAssignedTasks],
      ["Total Projects", dashboard.totalProjects],
      ["Overdue Tasks", dashboard.overdueTasks]
    ]
  };

  const cards = cardSets[user.role] || [];

  return (
    <div className="container-fluid p-4">
      <h2>Welcome, {user.name}</h2>
      <p className="text-muted mb-4">Here's an overview of your workspace.</p>

      <div className="row g-3">
        {cards.map(([title, value]) => (
          <div className="col-12 col-sm-6 col-xl-3" key={title}>
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <p className="text-muted mb-2">{title}</p>
                <h3 className="mb-0">{value ?? 0}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {dashboard.taskStatus && (
        <div className="card mt-4">
          <div className="card-body">
            <h5>Task Overview</h5>
            <div className="row g-3">
              {[
                ["To Do", dashboard.taskStatus.todo],
                ["In Progress", dashboard.taskStatus.inProgress],
                ["Completed", dashboard.taskStatus.completed]
              ].map(([label, value]) => (
                <div className="col-12 col-md-4" key={label}>
                  <p className="text-muted mb-1">{label}</p>
                  <h4>{value ?? 0}</h4>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
