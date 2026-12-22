
import { useState } from "react";
import { Link } from "react-router-dom";
import useLogin from "../hooks/useLogin";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");

  const { handleLogin, loading, error } = useLogin();

  const handleSubmit = (event) => {
    event.preventDefault();
    setEmailError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    handleLogin(cleanEmail, password);
  };

  return (
    <div className="teamflow-login">
      <div className="row g-0 min-vh-100">

        {/* Left Section */}
        <section className="col-lg-6 auth-decoration d-flex align-items-center justify-content-center p-4 p-lg-5">
          <div className="auth-decoration-content w-100">

            <Link to="/" className="login-brand text-decoration-none">
              <span className="login-brand-icon">T</span>
              <span>TeamFlow</span>
            </Link>

            <span className="login-eyebrow d-block mt-5 mb-3">
              YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
            </span>

            <h1 className="fw-bold display-4 mb-4">
              Work better.
              <br />
              Achieve <span>together.</span>
            </h1>

            <p className="login-description mb-4">
              Bring your projects, people and tasks together
              in one organized workspace. Stay focused,
              stay connected, and move every project forward.
            </p>

            <div className="auth-feature-list d-flex flex-column gap-3">
              <div className="d-flex align-items-center gap-3">
                <span>✓</span>
                <p className="mb-0">Manage projects with clarity</p>
              </div>

              <div className="d-flex align-items-center gap-3">
                <span>✓</span>
                <p className="mb-0">Stay on top of every task</p>
              </div>

              <div className="d-flex align-items-center gap-3">
                <span>✓</span>
                <p className="mb-0">Keep your team aligned</p>
              </div>
            </div>

            <div className="login-decoration-footer mt-5 pt-3">
              Organize better. Achieve more.
            </div>

          </div>
        </section>

        {/* Right Section */}
        <section className="col-lg-6 auth-form-area d-flex align-items-center justify-content-center p-4 p-lg-5">
          <div className="auth-card login-card w-100">

            <div className="auth-brand mb-4">
              <span className="auth-eyebrow">
                TEAMFLOW WORKSPACE
              </span>

              <h2 className="fw-bold mt-3">Welcome</h2>

              <p>Sign in to continue to your workspace.</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  className="form-control"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setEmailError("");
                  }}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              {emailError && (
                <div className="alert alert-danger py-2">
                  {emailError}
                </div>
              )}

              {error && (
                <div className="alert alert-danger py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary login-submit w-100"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
                {!loading && <span> →</span>}
              </button>
            </form>

            <div className="auth-footer text-center mt-4">
              <Link to="/forgot-password" className="auth-link">
                Forgot Password?
              </Link>
            </div>

            <div className="login-back-home text-center mt-4 pt-3">
              <Link to="/">← Back to Home</Link>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}

export default LoginPage;
