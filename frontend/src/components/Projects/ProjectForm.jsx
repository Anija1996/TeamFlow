
import { useState } from "react";

function ProjectForm({ onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    projectName: "",
    description: "",
    startDate: "",
    originalDeadline: ""
  });

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    onSubmit({
      ...formData,
      currentDeadline: formData.originalDeadline
    });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-3 mb-4">
      <h5 className="mb-3">Create New Project</h5>

      <div className="mb-3">
        <label className="form-label">Project Name</label>
        <input
          type="text"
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
        />
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Start Date</label>
          <input
            type="date"
            name="startDate"
            className="form-control"
            value={formData.startDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Deadline</label>
          <input
            type="date"
            name="originalDeadline"
            className="form-control"
            value={formData.originalDeadline}
            onChange={handleChange}
            min={formData.startDate || undefined}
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
          {loading ? "Creating..." : "Create Project"}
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
