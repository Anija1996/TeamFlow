
import { Link } from "react-router-dom";
import { formatDisplayDate } from "../../utils/dateUtils";

const statuses = ["To Do", "In Progress", "Completed"];

function KanbanBoard({
  tasks,
  role,
  onStatusChange,
  updatingTaskId,
  onDelete
}) {
  const canUpdateStatus = role === "Team Member";
  const canManage = role === "Project Manager";

  const getPriorityClass = (priority) => {
    if (priority === "High") return "bg-danger";
    if (priority === "Medium") return "bg-warning text-dark";
    return "bg-success";
  };

  return (
    <div className="row g-3">
      {statuses.map((status) => {
        const columnTasks = tasks.filter(
          (task) => task.status === status
        );

        return (
          <div className="col-12 col-md-6 col-xl-4" key={status}>
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-semibold mb-0">{status}</h6>
                  <span className="badge bg-secondary">
                    {columnTasks.length}
                  </span>
                </div>

                {columnTasks.length === 0 ? (
                  <p className="text-muted small mb-0">
                    No tasks in this column.
                  </p>
                ) : (
                  <div
                    className="d-flex flex-column gap-3 overflow-auto"
                   
                  >
                    {columnTasks.map((task) => (
                      <div
                        className="card shadow-sm flex-shrink-0"
                        key={task._id}
                      >
                        <div className="card-body">
                          <h6 className="fw-semibold mb-2">
                            {task.title}
                          </h6>

                          <p className="text-muted small mb-3">
                            {task.description || "No description provided."}
                          </p>

                          <p className="small mb-2">
                            <strong>Project:</strong>{" "}
                            {task.projectId?.projectName || "-"}
                          </p>

                          <p className="small mb-2">
                            <strong>Start Date:</strong>{" "}
                            {formatDisplayDate(task.projectId?.startDate)}
                          </p>

                          {!canUpdateStatus && (
                            <p className="small mb-2">
                              <strong>Assigned to:</strong>{" "}
                              {task.assignedTo?.name || "Unassigned"}
                            </p>
                          )}

                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <span
                              className={`badge ${getPriorityClass(task.priority)}`}
                            >
                              {task.priority}
                            </span>

                            <span className="small text-muted">
                              Due: {formatDisplayDate(task.currentDeadline)}
                            </span>
                          </div>

                          {canUpdateStatus && (
                            <select
                              className="form-select form-select-sm mb-3"
                              value={task.status}
                              disabled={updatingTaskId === task._id}
                              onChange={(event) =>
                                onStatusChange(task._id, event.target.value)
                              }
                              aria-label={`Change status of ${task.title}`}
                            >
                              {statuses.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          )}

                          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3">
                            <Link
                              to={`/tasks/${task._id}`}
                              className="text-primary small fw-semibold text-decoration-none"
                            >
                              View Task Details
                              <i className="bi bi-arrow-right ms-2"></i>
                            </Link>

                            {canManage && (
                              <button
                                type="button"
                                className="btn btn-sm btn-danger"
                                onClick={() => onDelete(task._id)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default KanbanBoard;
