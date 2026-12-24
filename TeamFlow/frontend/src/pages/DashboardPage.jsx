
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useDashboardData from "../hooks/useDashboardData";
import { getProjects } from "../services/projectService";
import { getTasks } from "../services/taskService";
import { isDateOverdue } from "../utils/dateUtils";

function DashboardPage() {
  const { user, token } = useAuth();
  const { dashboard, loading, error } = useDashboardData(token);

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [extraLoading, setExtraLoading] = useState(true);
  const [extraError, setExtraError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboardLists() {
      try {
        const [projectResult, taskResult] = await Promise.all([
          getProjects(token),
          getTasks(token)
        ]);

        if (active) {
          setProjects(projectResult.data || []);
          setTasks(taskResult.data || []);
        }
      } catch (err) {
        if (active) setExtraError(err.message);
      } finally {
        if (active) setExtraLoading(false);
      }
    }

    if (token) loadDashboardLists();

    return () => {
      active = false;
    };
  }, [token]);

  if (loading || extraLoading) {
    return <p className="p-4">Loading dashboard...</p>;
  }

  if (error || extraError) {
    return (
      <div className="alert alert-danger m-3">
        {error || extraError}
      </div>
    );
  }

  const commonCards = [
    {
      label: "Total Projects",
      value: dashboard.totalProjects ?? 0,
      icon: "▦"
    },
    {
      label: "Total Tasks",
      value: dashboard.totalTasks ?? 0,
      icon: "✓"
    },
    {
      label: "Pending Tasks",
      value: dashboard.taskStatus?.todo ?? 0,
      icon: "◷"
    },
    {
      label: "Completed Tasks",
      value: dashboard.taskStatus?.completed ?? 0,
      icon: "✓"
    }
  ];

  const cards = {
    Admin: [
      ...commonCards,
      {
        label: "Completed Projects",
        value: projects.filter(
          (project) => project.status === "Completed"
        ).length,
        icon: "✓"
      },
      {
        label: "Total Users",
        value: dashboard.totalUsers ?? 0,
        icon: "👥"
      },
      {
        label: "Active Users",
        value: dashboard.activeUsers ?? 0,
        icon: "✓"
      },
      {
        label: "Inactive Users",
        value: dashboard.inactiveUsers ?? 0,
        icon: "◷"
      }
    ],

    "Project Manager": commonCards,

    "Team Member": [
      {
        label: "Total Projects",
        value: dashboard.totalProjects ?? 0,
        icon: "▦"
      },
      {
        label: "Total Tasks",
        value: dashboard.totalAssignedTasks ?? 0,
        icon: "✓"
      },
      {
        label: "Pending Tasks",
        value: dashboard.taskStatus?.todo ?? 0,
        icon: "◷"
      },
      {
        label: "Completed Tasks",
        value: dashboard.taskStatus?.completed ?? 0,
        icon: "✓"
      }
    ]
  };

  const stats = cards[user?.role] || [];
  const isTeamMember = user?.role === "Team Member";
  const isAdmin = user?.role === "Admin";

  const recentProjects = [...projects]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 4);

  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 4);

  const recentTeamMemberTasks = recentTasks.slice(0, 2);

  const taskCounts = tasks.reduce(
    (counts, task) => {
      if (task.status === "To Do") counts.todo++;
      if (task.status === "In Progress") counts.inProgress++;
      if (task.status === "Completed") counts.completed++;

      if (task.priority === "High") counts.high++;
      if (task.priority === "Medium") counts.medium++;
      if (task.priority === "Low") counts.low++;

      if (
        task.status !== "Completed" &&
        isDateOverdue(task.currentDeadline)
      ) {
        counts.overdue++;
      }

      return counts;
    },
    {
      todo: 0,
      inProgress: 0,
      completed: 0,
      high: 0,
      medium: 0,
      low: 0,
      overdue: 0
    }
  );

  const workload = projects.map((project) => {
    const projectTasks = tasks.filter(
      (task) =>
        String(task.projectId?._id || task.projectId) === String(project._id)
    );

    const counts = projectTasks.reduce(
      (result, task) => {
        result.total++;

        if (task.status === "Completed") result.completed++;
        if (task.status === "In Progress") result.inProgress++;
        if (task.status === "To Do") result.pending++;

        return result;
      },
      { total: 0, completed: 0, inProgress: 0, pending: 0 }
    );

    return {
      ...project,
      ...counts,
      progress: counts.total
        ? Math.round((counts.completed / counts.total) * 100)
        : 0
    };
  });

  const recentWorkload = [...workload]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 2);

  return (
    <div className="container-fluid py-4 px-3">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Overview</h3>
        <p className="text-muted mb-0">
          View the Overall Projects and Tasks Summary.
        </p>
      </div>

      <div className="row g-3 dashboard-stats">
        {stats.map((card) => (
          <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
            <div className="dashboard-stat-card">
              <div className="d-flex justify-content-between align-items-center">
                <span className="dashboard-muted">{card.label}</span>
                <span className="dashboard-stat-icon">{card.icon}</span>
              </div>
              <h2>{card.value}</h2>
            </div>
          </div>
        ))}
      </div>

      {isTeamMember ? (
        <div className="row g-4 dashboard-section">
          <div className="col-12 col-lg-7">
            <section className="dashboard-panel dashboard-team-member-panel">
              <div className="dashboard-panel-heading">
                <h5>Task Summary</h5>
                <Link to="/tasks">View All</Link>
              </div>

              {tasks.length === 0 ? (
                <div className="dashboard-empty dashboard-project-empty">
                  <div className="dashboard-empty-icon">✓</div>
                  <h6>No tasks assigned yet</h6>
                  <p>Your assigned tasks will appear here.</p>
                </div>
              ) : (
                <div className="dashboard-project-list">
                  {recentTeamMemberTasks.map((task) => (
                    <Link
                      to={`/tasks/${task._id}`}
                      className="dashboard-project-item"
                      key={task._id}
                    >
                      <div>
                        <strong>{task.title}</strong>
                        <span>{task.status}</span>
                      </div>
                      <span className="dashboard-project-arrow">›</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="col-12 col-lg-5">
            <section className="dashboard-panel dashboard-bottom-panel">
              <div className="dashboard-panel-heading">
                <h5>Task Workload</h5>
                <Link to="/tasks">View All</Link>
              </div>

              {tasks.length === 0 ? (
                <div className="dashboard-empty">
                  <div className="dashboard-workload-icon">✓</div>
                  <p>
                    Your task workload will appear here when tasks are assigned.
                  </p>
                </div>
              ) : (
                <div className="dashboard-workload-list">
                  <div className="row g-3">
                    <div className="col-6">
                      <div className="dashboard-workload-item">
                        <span className="dashboard-muted">Low Priority</span>
                        <h4 className="mb-0">{taskCounts.low}</h4>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="dashboard-workload-item">
                        <span className="dashboard-muted">Medium Priority</span>
                        <h4 className="mb-0">{taskCounts.medium}</h4>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="dashboard-workload-item">
                        <span className="dashboard-muted">High Priority</span>
                        <h4 className="mb-0">{taskCounts.high}</h4>
                      </div>
                    </div>

                    <div className="col-6">
                      <div className="dashboard-workload-item">
                        <span className="dashboard-muted">Overdue Tasks</span>
                        <h4 className="mb-0">{taskCounts.overdue}</h4>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      ) : (
        <div className="row g-4 dashboard-section">
          <div className="col-12 col-lg-7">
            <section className="dashboard-panel h-100">
              <div className="dashboard-panel-heading">
                <h5>Project Summary</h5>
                <Link to="/projects">View All</Link>
              </div>

              {projects.length === 0 ? (
                <div className="dashboard-empty dashboard-project-empty">
                  <div className="dashboard-empty-icon">▤</div>
                  <h6>No projects yet</h6>
                  <p>Projects assigned to you will appear here.</p>
                </div>
              ) : (
                <div className="dashboard-project-list">
                  {recentProjects.map((project) => (
                    <Link
                      to={`/projects/${project._id}`}
                      className="dashboard-project-item"
                      key={project._id}
                    >
                      <div>
                        <strong>{project.projectName}</strong>
                        <span>{project.status}</span>
                      </div>
                      <span className="dashboard-project-arrow">›</span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="col-12 col-lg-5">
            {isAdmin ? (
              <section className="dashboard-panel dashboard-bottom-panel h-100">
                <div className="dashboard-panel-heading">
                  <h5>Task Summary</h5>
                  <Link to="/tasks">View All</Link>
                </div>

                {tasks.length === 0 ? (
                  <div className="dashboard-empty dashboard-project-empty">
                    <div className="dashboard-empty-icon">✓</div>
                    <h6>No tasks yet</h6>
                    <p>Tasks will appear here when they are created.</p>
                  </div>
                ) : (
                  <div className="dashboard-project-list">
                    {recentTasks.map((task) => (
                      <Link
                        to={`/tasks/${task._id}`}
                        className="dashboard-project-item"
                        key={task._id}
                      >
                        <div>
                          <strong>{task.title}</strong>
                          <span>{task.status}</span>
                        </div>
                        <span className="dashboard-project-arrow">›</span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <section className="dashboard-panel dashboard-bottom-panel h-100">
                <div className="dashboard-panel-heading">
                  <h5>Project Workload</h5>
                  <Link to="/projects">View All</Link>
                </div>

                {workload.length === 0 ? (
                  <div className="dashboard-empty">
                    <div className="dashboard-workload-icon">▤</div>
                    <p>
                      Project workload will appear here when projects are created.
                    </p>
                  </div>
                ) : (
                  <div className="dashboard-workload-list">
                    {recentWorkload.map((item) => (
                      <div className="dashboard-workload-item" key={item._id}>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div>
                            <strong>{item.projectName}</strong>
                            <div className="dashboard-muted">
                              {item.total} Tasks
                            </div>
                          </div>
                        </div>

                        <div className="d-flex justify-content-between mb-3">
                          <small className="dashboard-muted">
                            {item.progress}% Completed
                          </small>
                          <small className="dashboard-muted">
                            {item.status}
                          </small>
                        </div>

                        <div className="row g-2">
                          <div className="col-4">
                            <small className="dashboard-muted d-block">
                              <span className="legend-dot completed-dot" />
                              Completed
                            </small>
                            <strong>{item.completed}</strong>
                          </div>

                          <div className="col-4">
                            <small className="dashboard-muted d-block">
                              <span className="legend-dot progress-dot" />
                              In Progress
                            </small>
                            <strong>{item.inProgress}</strong>
                          </div>

                          <div className="col-4">
                            <small className="dashboard-muted d-block">
                              <span className="legend-dot todo-dot" />
                              Pending
                            </small>
                            <strong>{item.pending}</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
