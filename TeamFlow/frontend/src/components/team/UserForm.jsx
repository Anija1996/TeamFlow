
import { useState } from "react";

function UserForm({ onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "Team Member",
    designation: ""
  });

  const [error, setError] = useState("");

  const password = formData.password;

  const passwordChecks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password)
  ];

  const strengthScore = passwordChecks.filter(Boolean).length;

  let passwordStrength = "Weak";
  let strengthColor = "text-danger";

  if (strengthScore >= 3) {
    passwordStrength = "Medium";
    strengthColor = "text-warning";
  }

  if (strengthScore === 5) {
    passwordStrength = "Strong";
    strengthColor = "text-success";
  }

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "phone"
          ? value.replace(/\D/g, "").slice(0, 10)
          : value
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Please enter the user's full name.");
      return;
    }

    if (
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
        formData.email.trim()
      )
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    if (strengthScore !== 5) {
      setError(
        "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Password and confirmation do not match.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError(
        "Phone number is required and must contain exactly 10 digits."
      );
      return;
    }

    if (!formData.designation.trim()) {
      setError("Please enter the user's designation.");
      return;
    }

    const { confirmPassword, ...userData } = formData;

    onSubmit({
      ...userData,
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      phone: userData.phone,
      designation: userData.designation.trim()
    });
  };

  return (
    <div className="dashboard-panel shadow-lg p-4 p-md-5 mb-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h4 className="page-heading fw-semibold mb-1">Create New User</h4>
          <p className="text-muted mb-0">
            Enter the details to create a company user account.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              className="form-control border-secondary"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">
              Email
            </label>
            <input
              type="email"
              name="email"
              className="form-control border-secondary"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">
              Initial Password
            </label>
            <input
              type="password"
              name="password"
              className="form-control border-secondary"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            {formData.password && (
              <small className={`d-block mt-1 fw-semibold ${strengthColor}`}>
                Password strength: {passwordStrength}
              </small>
            )}
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              className={`form-control border-secondary${
                formData.confirmPassword
                  ? passwordsMatch
                    ? "is-valid"
                    : "is-invalid"
                  : ""
              }`}
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            {formData.confirmPassword && (
              <small
                className={`d-block mt-1 ${
                  passwordsMatch ? "text-success" : "text-danger"
                }`}
              >
                {passwordsMatch
                  ? "Passwords match."
                  : "Passwords do not match."}
              </small>
            )}
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              className="form-control border-secondary"
              value={formData.phone}
              onChange={handleChange}
              maxLength={10}
              minLength={10}
              inputMode="numeric"
              pattern="[0-9]{10}"
              placeholder="Enter 10-digit phone number"
              required
            />
            <small className="text-muted">
              Exactly 10 digits are required.
            </small>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">
              Role
            </label>
            <select
              name="role"
              className="form-select border-secondary"
              value={formData.role}
              onChange={handleChange}
            >
              <option value="Team Member">Team Member</option>
              <option value="Project Manager">Project Manager</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold">
              Designation
            </label>
            <input
              type="text"
              name="designation"
              className="form-control border-secondary"
              value={formData.designation}
              onChange={handleChange}
              placeholder="e.g. Frontend Developer"
              required
            />
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mt-4">
          <button
            type="submit"
            className="btn btn-primary px-4"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create User"}
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary px-4"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default UserForm;
