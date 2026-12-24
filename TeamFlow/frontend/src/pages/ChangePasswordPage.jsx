import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { changePassword } from "../services/authService";

function ChangePasswordPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const checks = [
    newPassword.length >= 8,
    /[A-Z]/.test(newPassword),
    /[a-z]/.test(newPassword),
    /[0-9]/.test(newPassword),
    /[^A-Za-z0-9]/.test(newPassword)
  ];

  const score = checks.filter(Boolean).length;

  const strength =
    score <= 2 ? "Weak" : score <= 4 ? "Medium" : "Strong";

  const match = confirmPassword && newPassword === confirmPassword;
  const mismatch = confirmPassword && newPassword !== confirmPassword;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (score !== 5) {
      setError(
        "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setLoading(true);

    try {
      const result = await changePassword(
        { currentPassword, newPassword },
        token
      );

      setMessage(result.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4 px-3">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-7 col-xl-6">
          <div className="dashboard-panel shadow-lg p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
              <div>
                <h3 className="page-heading fw-semibold mb-1">Change Password</h3>
                <p className="text-muted mb-0">
                  Reset Your Password Here.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => navigate("/profile")}
                disabled={loading}
              >
                Back to Profile
              </button>
            </div>

            <hr className="my-3" />

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="alert alert-success" role="alert">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="current-password" className="form-label">
                  Current Password
                </label>

                <input
                  id="current-password"
                  type="password"
                  className="form-control"
                  value={currentPassword}
                  onChange={(event) =>
                    setCurrentPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="new-password" className="form-label">
                  New Password
                </label>

                <input
                  id="new-password"
                  type="password"
                  className="form-control"
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  required
                />

                {newPassword && (
                  <div className="mt-2">
                    <small className="text-muted">
                      Password strength:{" "}
                    </small>

                    <small
                      className={`fw-semibold ${
                        strength === "Weak"
                          ? "text-danger"
                          : strength === "Medium"
                          ? "text-warning"
                          : "text-success"
                      }`}
                    >
                      {strength}
                    </small>
                  </div>
                )}

                <small className="dashboard-muted">
                  At least 8 characters, including uppercase, lowercase,
                  number and special character.
                </small>
              </div>

              <div className="mb-4">
                <label htmlFor="confirm-password" className="form-label">
                  Confirm New Password
                </label>

                <input
                  id="confirm-password"
                  type="password"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  required
                />

                {mismatch && (
                  <small className="text-danger d-block mt-2">
                    Passwords do not match.
                  </small>
                )}

                {match && (
                  <small className="text-success d-block mt-2">
                    Passwords match.
                  </small>
                )}
              </div>

              <div className="d-flex gap-2 flex-wrap">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate("/profile")}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Change Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordPage;