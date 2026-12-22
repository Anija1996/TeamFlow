
import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import { getDashboardData } from "../services/dashboardService";

function DashboardPage() {
  const { user, token } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadDashboard = async () => {
      try {
        const result = await getDashboardData(token);

        if (isActive) {
          setDashboard(result.data);
        }
      } catch (error) {
        if (isActive) {
          setError(error.message);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isActive = false;
    };
  }, [token]);

  const getDashboardCards = () => {
    if (!dashboard) {
      return [];
    }

    if (user.role === "Admin") {
      return [
        { title: "Total Users", value: dashboard.totalUsers },
        { title: "Active Users", value: dashboard.activeUsers },
        { title: "Inactive Users", value: dashboard.inactiveUsers },
        { title: "Total Projects", value: dashboard.totalProjects },
        { title: "Total Tasks", value: dashboard.totalTasks }
      ];
    }

    if (user.role === "Project Manager") {
      return [
        { title: "Total Projects", value: dashboard.totalProjects },
        { title: "Total Tasks", value: dashboard.totalTasks },
        { title: "High Priority Tasks", value: dashboard.highPriorityTasks },
        { title: "Overdue Tasks", value: dashboard.overdueTasks }
      ];
    }

    return [
      { title: "Assigned Tasks", value: dashboard.totalAssignedTasks },
      { title: "Total Projects", value: dashboard.totalProjects },
      { title: "Overdue Tasks", value: dashboard.overdueTasks }
    ];
  };

  if (loading) {
    return (
      <div className="container-fluid p-4">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2>Welcome, {user.name}</h2>
        <p className="text-muted">
          Here's an overview of your workspace.
        </p>
      </div>

      <div className="row g-3">
        {getDashboardCards().map((card) => (
          <div className="col-12 col-sm-6 col-xl-3" key={card.title}>
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <p className="text-muted mb-2">{card.title}</p>
                <h3 className="mb-0">{card.value ?? 0}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {dashboard.taskStatus && (
        <div className="card mt-4 shadow-sm">
          <div className="card-body">
            <h5 className="mb-3">Task Overview</h5>

            <div className="row g-3">
              <div className="col-12 col-md-4">
                <p className="text-muted mb-1">To Do</p>
                <h4>{dashboard.taskStatus.todo}</h4>
              </div>

              <div className="col-12 col-md-4">
                <p className="text-muted mb-1">In Progress</p>
                <h4>{dashboard.taskStatus.inProgress}</h4>
              </div>

              <div className="col-12 col-md-4">
                <p className="text-muted mb-1">Completed</p>
                <h4>{dashboard.taskStatus.completed}</h4>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
