
import { Link } from 'react-router-dom'

function LoginPage() {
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
            <div>
              <span>✓</span>
              <p>Manage projects with clarity</p>
            </div>

            <div>
              <span>✓</span>
              <p>Stay on top of every task</p>
            </div>

            <div>
              <span>✓</span>
              <p>Keep your team aligned</p>
            </div>
          </div>

          <div className="login-decoration-footer">
            Organize better. Achieve more.
          </div>

        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-card login-card">

          <div className="auth-brand">
            <span className="auth-eyebrow">
              TEAMFLOW WORKSPACE
            </span>

            <h2>Welcome</h2>

            <p>
              Sign in to continue to your workspace.
            </p>
          </div>

          <form>
            <div className="mb-3">
              <label className="form-label">
                Email Address
              </label>

              <input
                type="email"
                className="form-control"
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Password
              </label>

              <input
                type="password"
                className="form-control"
                placeholder="Enter your password"
                required
              />
            </div>

            <button
              type="button"
              className="btn btn-primary login-submit"
            >
              Sign In <span>→</span>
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
  )
}

export default LoginPage
