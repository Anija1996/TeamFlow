import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="tf-dark-footer py-4">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
        <Link
          to="/"
          className="text-white text-decoration-none fw-bold fs-5"
        >
          <span className="tf-orange">✦</span> TeamFlow
        </Link>

        <span className="small text-white">
          Organize better. Achieve more.
        </span>

        <span className="small text-white">
          © 2026 TeamFlow
        </span>
      </div>
    </footer>
  );
}

export default Footer;