
import { useState } from "react";
import { formatDateInput } from "../../utils/dateUtils";

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function ProjectForm({ onSubmit, onCancel, loading, initialData, isEditing }) {
  const today = getTodayDate();

  const [formData, setFormData] = useState({
    projectName: initialData?.projectName || "",
    description: initialData?.description || "",
    startDate: formatDateInput(initialData?.startDate),
    originalDeadline: formatDateInput(initialData?.originalDeadline),
    currentDeadline: formatDateInput(
      initialData?.currentDeadline || initialData?.originalDeadline
    ),
    status: initialData?.status || "Not Started"
  });

  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!formData.projectName.trim()) {
      setError("Project title is required.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Project description is required.");
      return;
    }

    if (!formData.startDate || !formData.originalDeadline) {
      setError("Please provide the project start date and deadline.");
      return;
    }

    if (
      !isEditing &&
      (formData.startDate < today ||
        formData.originalDeadline < today)
    ) {
      setError("Past dates are not allowed.");
      return;
    }

    if (formData.originalDeadline < formData.startDate) {
      setError("Original deadline cannot be before the start date.");
      return;
    }

    const currentDeadline = isEditing
      ? formData.currentDeadline
      : formData.originalDeadline;

    if (!currentDeadline) {
      setError("Please provide a current deadline.");
      return;
    }

    if (!isEditing && currentDeadline < today) {
      setError("Current deadline cannot be in the past.");
      return;
    }

    if (currentDeadline < formData.startDate) {
      setError("Current deadline cannot be before the project start date.");
      return;
    }

    onSubmit({
      ...formData,
      projectName: formData.projectName.trim(),
      description: formData.description.trim(),
      currentDeadline
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="dashboard-panel shadow-lg p-4 p-md-5 mb-4"
    >
      <h2 className="fw-bold mb-4 page-heading">
        {isEditing ? "Edit Project" : "Create New Project"}
      </h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="mb-3">
        <label className="form-label">Project Name</label>
        <input
          name="projectName"
          className="form-control"
          value={formData.projectName}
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
          required
        />
      </div>

      {isEditing && (
        <div className="mb-3">
          <label className="form-label">Project Status</label>
          <select
            name="status"
            className="form-select"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      )}

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Start Date</label>
          <input
            type="date"
            name="startDate"
            className="form-control"
            value={formData.startDate}
            onChange={handleChange}
            min={isEditing ? undefined : today}
            disabled={isEditing}
            required
          />
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Original Deadline</label>
          <input
            type="date"
            name="originalDeadline"
            className="form-control"
            value={formData.originalDeadline}
            onChange={handleChange}
            min={
              isEditing
                ? undefined
                : formData.startDate > today
                  ? formData.startDate
                  : today
            }
            disabled={isEditing}
            required
          />
        </div>

        {isEditing && (
          <div className="col-md-6 mb-3">
            <label className="form-label">Current Deadline</label>
            <input
              type="date"
              name="currentDeadline"
              className="form-control"
              value={formData.currentDeadline}
              onChange={handleChange}
              min={formData.startDate}
              required
            />
          </div>
        )}
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={loading}>
          {loading
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Create Project"}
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

export default ProjectForm;
