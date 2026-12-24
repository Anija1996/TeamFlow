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
    currentDeadline: formatDateInput(
      initialData?.currentDeadline || initialData?.originalDeadline
    )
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

    if (!formData.startDate || !formData.currentDeadline) {
      setError("Please provide the project start date and deadline.");
      return;
    }

    if (
      !isEditing &&
      (formData.startDate < today || formData.currentDeadline < today)
    ) {
      setError("Past dates are not allowed.");
      return;
    }

    if (formData.currentDeadline < formData.startDate) {
      setError("Deadline cannot be before the project start date.");
      return;
    }

    onSubmit({
      projectName: formData.projectName.trim(),
      description: formData.description.trim(),
      startDate: formData.startDate,
      ...(isEditing
        ? {
            currentDeadline: formData.currentDeadline
          }
        : {
            originalDeadline: formData.currentDeadline,
            currentDeadline: formData.currentDeadline
          })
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
        <label className="form-label fw-semibold text-dark">
          Project Name
        </label>
        <input
          name="projectName"
          className="form-control border-secondary"
          value={formData.projectName}
          onChange={handleChange}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold text-dark">
          Description
        </label>
        <textarea
          name="description"
          className="form-control border-secondary"
          rows="3"
          value={formData.description}
          onChange={handleChange}
          required
        />
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold text-dark">
            Start Date
          </label>
          <input
            type="date"
            name="startDate"
            className="form-control border-secondary"
            value={formData.startDate}
            onChange={handleChange}
            min={isEditing ? undefined : today}
            disabled={isEditing}
            required
          />
        </div>

        

        <div className="col-md-6 mb-3">
          <label className="form-label fw-semibold text-dark">
            Deadline
          </label>
          <input
            type="date"
            name="currentDeadline"
            className="form-control border-secondary"
            value={formData.currentDeadline}
            onChange={handleChange}
            min={
              isEditing
                ? formData.startDate
                : formData.startDate > today
                  ? formData.startDate
                  : today
            }
            required
          />
        </div>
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