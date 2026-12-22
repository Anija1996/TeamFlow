import { useEffect, useState } from "react";

function formatDateForInput(date) {
  if (!date) return "";

  return new Date(date).toISOString().slice(0, 10);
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
  const [formData, setFormData] = useState({
    projectId: initialData?.projectId?._id || initialData?.projectId || "",
    title: initialData?.title || "",
    description: initialData?.description || "",
    assignedTo: initialData?.assignedTo?._id || initialData?.assignedTo || "",
    priority: initialData?.priority || "Medium",
    originalDeadline: formatDateForInput(
      initialData?.originalDeadline
    ),
    currentDeadline: formatDateForInput(
      initialData?.currentDeadline || initialData?.originalDeadline
    )
  });

  useEffect(() => {
    setFormData({
      projectId: initialData?.projectId?._id || initialData?.projectId || "",
      title: initialData?.title || "",
      description: initialData?.description || "",
      assignedTo: initialData?.assignedTo?._id || initialData?.assignedTo || "",
      priority: initialData?.priority || "Medium",
      originalDeadline: formatDateForInput(
        initialData?.originalDeadline
      ),
      currentDeadline: formatDateForInput(
        initialData?.currentDeadline || initialData?.originalDeadline
      )
    });
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    if (name === "projectId") {
      onProjectChange(value);
    }
  };

  const handleSubmit = (event) => {
  event.preventDefault();

  const data = {
    title: formData.title,
    description: formData.description,
    assignedTo: formData.assignedTo || null,
    priority: formData.priority,
    originalDeadline: formData.originalDeadline,
    currentDeadline: formData.currentDeadline || formData.originalDeadline
  };

  if (!initialData) {
    data.projectId = formData.projectId;
  }

  onSubmit(data);
};

  return (
    <form onSubmit={handleSubmit} className="card p-3 mb-4">
      <h5 className="mb-3">
        {initialData ? "Edit Task" : "Create New Task"}
      </h5>

      <div className="mb-3">
        <label className="form-label">Project</label>
        <select
          name="projectId"
          className="form-select"
          value={formData.projectId}
          onChange={handleChange}
          required
          disabled={Boolean(initialData)}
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
        <label className="form-label">Task Title</label>
        <input
          type="text"
          name="title"
          className="form-control"
          value={formData.title}
          onChange={handleChange}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Description</label>
        <textarea
          name="description"
          className="form-control"
          rows="3"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Assign To</label>
          <select
            name="assignedTo"
            className="form-select"
            value={formData.assignedTo}
            onChange={handleChange}
          >
            <option value="">Unassigned</option>

            {members
              .filter((member) => member.userId?.role === "Team Member")
              .map((member) => (
                <option
                  key={member.userId._id}
                  value={member.userId._id}
                >
                  {member.userId.name}
                </option>
              ))}
          </select>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Priority</label>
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

        <div className="col-md-6 mb-3">
          <label className="form-label">Original Deadline</label>
          <input
            type="date"
            name="originalDeadline"
            className="form-control"
            value={formData.originalDeadline}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Current Deadline</label>
          <input
            type="date"
            name="currentDeadline"
            className="form-control"
            value={formData.currentDeadline}
            onChange={handleChange}
            min={formData.originalDeadline || undefined}
            required
          />
        </div>
      </div>

      <div className="d-flex gap-2">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : initialData
              ? "Save Changes"
              : "Create Task"}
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