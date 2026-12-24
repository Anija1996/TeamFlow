import { useEffect, useState } from "react";
import { formatDateInput } from "../../utils/dateUtils";

function getFormData(task) {
  return {
    projectId: task?.projectId?._id || task?.projectId || "",
    title: task?.title || "",
    description: task?.description || "",
    assignedTo: task?.assignedTo?._id || task?.assignedTo || "",
    priority: task?.priority || "Medium",
    originalDeadline: formatDateInput(task?.originalDeadline),
    currentDeadline: formatDateInput(
      task?.currentDeadline || task?.originalDeadline
    )
  };
}

function TaskForm({
  projects,
  members,
  initialData,
  onProjectChange,
  onSubmit,
  onCancel,
  loading
}) {
  const [formData, setFormData] = useState(getFormData(initialData));
  const [error, setError] = useState("");

  useEffect(() => {
    setFormData(getFormData(initialData));
  }, [initialData]);

  const selectedProject = projects.find(
    (project) => project._id === formData.projectId
  );

  const projectStartDate = formatDateInput(selectedProject?.startDate);
  const projectEndDate = formatDateInput(selectedProject?.currentDeadline);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");

    if (name === "projectId") {
      onProjectChange(value);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Task description cannot be empty.");
      return;
    }

    if (!initialData && !formData.originalDeadline) {
      setError("Please select an original deadline.");
      return;
    }

    const currentDeadline =
      formData.currentDeadline || formData.originalDeadline;

    if (!currentDeadline) {
      setError("Please select a current deadline.");
      return;
    }

        if (!projectStartDate || !projectEndDate) {
      setError("Project date range is not available.");
      return;
    }

    if (
      !initialData &&
      (formData.originalDeadline < projectStartDate ||
        formData.originalDeadline > projectEndDate)
    ) {
      setError("Original deadline must be within the project date range.");
      return;
    }

    if (
      currentDeadline < projectStartDate ||
      currentDeadline > projectEndDate
    ) {
      setError("Current deadline must be within the project date range.");
      return;
    }

    const data = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      assignedTo: formData.assignedTo || null,
      priority: formData.priority,
      currentDeadline
    };

    if (!initialData) {
      data.projectId = formData.projectId;
      data.originalDeadline = formData.originalDeadline;
    }

    onSubmit(data);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="dashboard-panel shadow-lg p-4 p-md-5 mb-4"
    >
      <h2 className="fw-bold mb-4 page-heading">
        {initialData ? "Edit Task" : "Create New Task"}
      </h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="mb-3">
        <label className="form-label fw-semibold text-dark">Project</label>
        <select
          name="projectId"
          className="form-control"
          value={formData.projectId}
          onChange={handleChange}
          disabled={Boolean(initialData)}
          required
        >
          <option value="">Select Project</option>
          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.projectName}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold text-dark">Task Title</label>
        <input
          name="title"
          className="form-control  border-secondary"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold text-dark">Description</label>
        <textarea
          name="description"
          className="form-control"
          rows="3"
          value={formData.description}
          onChange={handleChange}
          required
        />
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold text-dark">Assign To</label>
          <select
            name="assignedTo"
            className="form-select  border-secondary"
            value={formData.assignedTo}
            onChange={handleChange}
          >
            <option value="">Unassigned</option>
            {members
              .filter((member) => member.userId?.role === "Team Member")
              .map((member) => (
                <option key={member.userId._id} value={member.userId._id}>
                  {member.userId.name}
                </option>
              ))}
          </select>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold text-dark">Priority</label>
          <select
            name="priority"
            className="form-select"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {!initialData && (
          <div className="col-md-6 mb-3">
            <label className="form-label fw-semibold text-dark">
              Original Deadline
            </label>
            <input
              type="date"
              name="originalDeadline"
              className="form-control"
              value={formData.originalDeadline}
              onChange={handleChange}
              min={projectStartDate}
              max={projectEndDate}
              required
            />
          </div>
        )}

        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold text-dark">Current Deadline</label>
          <input
            type="date"
            name="currentDeadline"
            className="form-control"
            value={formData.currentDeadline}
            onChange={handleChange}
            min={projectStartDate}
            max={projectEndDate}
            required
          />
        </div>
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Saving..." : initialData ? "Save Changes" : "Create Task"}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default TaskForm;
