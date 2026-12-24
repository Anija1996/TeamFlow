import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  getCurrentUser,
  updateProfile
} from "../services/authService";

function EditProfilePage() {
  const { token, updateAuthUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      const result = await getCurrentUser(token);

      setName(result.data.name || "");
      setEmail(result.data.email || "");
      setPhone(result.data.phone || "");
      setDesignation(result.data.designation || "");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Please provide a valid email address.");
      return;
    }

    if (phone && phone.length !== 10) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    setSaving(true);

    try {
      const result = await updateProfile(
        {
          email: email.trim().toLowerCase(),
          phone
        },
        token
      );

      updateAuthUser(result.data);
      navigate("/profile");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-4">Loading profile...</p>;
  }

  return (
    <div className="container-fluid py-4 px-3">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-10 col-md-8 col-lg-7 col-xl-6">
          <div className="dashboard-panel shadow-lg p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
              <div className="mb-4">
                <h3 className="page-heading fw-bold mb-1">Edit Profile</h3>
                <p className="text-muted mb-0">
                  Update Your Contact Information
                </p>
              </div>

              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => navigate("/profile")}
                disabled={saving}
              >
                Back to Profile
              </button>
            </div>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label
                  htmlFor="profile-name"
                  className="form-label"
                >
                  Full Name
                </label>

                <input
                  id="profile-name"
                  type="text"
                  className="form-control"
                  value={name}
                  disabled
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="profile-email"
                  className="form-label"
                >
                  Email Address
                </label>

                <input
                  id="profile-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label
                  htmlFor="profile-phone"
                  className="form-label"
                >
                  Phone Number
                </label>

                <input
                  id="profile-phone"
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(event) =>
                    setPhone(
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                  maxLength={10}
                  inputMode="numeric"
                  placeholder="10-digit phone number"
                />

                <small className="dashboard-muted">
                  Enter exactly 10 digits, or leave blank.
                </small>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="profile-designation"
                  className="form-label"
                >
                  Designation
                </label>

                <input
                  id="profile-designation"
                  type="text"
                  className="form-control"
                  value={designation}
                  disabled
                />
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate("/profile")}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditProfilePage;
