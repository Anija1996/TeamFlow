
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
    <div className="auth-page login-page">
      <div className="auth-decoration">
        <div className="auth-decoration-content">
          <Link to="/login" className="login-brand">
            <span className="login-brand-icon">T</span>
            <span>TeamFlow</span>
          </Link>

          <span className="login-eyebrow">
            YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
          </span>

          <h1>
            Work better.
            <br />
            Achieve <span>together.</span>
          </h1>

          <p className="login-description">
            Bring your projects, people and tasks together
            in one organized workspace. Stay focused,
            stay connected, and move every project forward.
          </p>

          <div className="auth-feature-list">
            <p>✓ Manage projects with clarity</p>
            <p>✓ Stay on top of every task</p>
            <p>✓ Keep your team aligned</p>
          </div>

          <div className="login-decoration-footer">
            Organize better. Achieve more.
          </div>
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-card login-card">
          <div className="auth-brand">
            <span className="auth-eyebrow">TEAMFLOW WORKSPACE</span>
            <h2>Welcome</h2>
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
              <div className="alert alert-danger">{emailError}</div>
            )}
            {error && <div className="alert alert-danger">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary login-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="auth-footer">
            <Link to="/forgot-password" className="auth-link">
              Forgot Password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
