
import './App.css'

function App() {
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand">
          <h1>TeamFlow</h1>
          <p>Project Management System</p>
        </div>

        <div className="login-heading">
          <h2>Welcome</h2>
          <p>Sign in to continue to your account</p>
        </div>

        <form>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Login As</label>
            <select className="form-select" required defaultValue="">
              <option value="" disabled>Select your role</option>
              <option value="Admin">Admin</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Team Member">Team Member</option>
            </select>
          </div>

          <button type="submit" className="btn login-button w-100">
            Login
          </button>
        </form>

        <p className="login-footer">
          TeamFlow © 2026. All rights reserved.
        </p>
      </div>
    </div>
  )
}

export default App
