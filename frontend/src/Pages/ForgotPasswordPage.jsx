
import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/authService";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const result = await forgotPassword(email);
      setMessage(result.message);
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "450px" }}>
      <div className="card p-4">
        <h3>Forgot Password?</h3>
        <p className="text-muted">
          Enter your registered email address to request a reset link.
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            className="form-control mb-3"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <button className="btn btn-primary w-100">
            Send Reset Link
          </button>
        </form>

        <Link to="/login" className="mt-3 text-center">
          Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
