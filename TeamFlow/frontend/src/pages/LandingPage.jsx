
import { Link } from "react-router-dom";

function LandingPage() {
  const features = [
    {
      number: "01",
      title: "Project Management",
      description:
        "Create projects, organize teams, assign responsibilities, and keep every project moving forward.",
      icon: "▦",
    },
    {
      number: "02",
      title: "Smart Task Tracking",
      description:
        "Manage daily work, track task progress, set deadlines, and stay on top of priorities.",
      icon: "✓",
    },
    {
      number: "03",
      title: "Team Collaboration",
      description:
        "Bring project managers and team members together in one organized workspace.",
      icon: "♧",
    },
    {
      number: "04",
      title: "Progress Monitoring",
      description:
        "Get a clear overview of project progress and understand what needs attention.",
      icon: "↗",
    },
  ];

  const aboutPoints = [
    {
      number: "01",
      title: "Organized Projects",
      description:
        "Create projects, assign project managers, and keep project information organized.",
    },
    {
      number: "02",
      title: "Clear Responsibilities",
      description:
        "Assign tasks to team members with priorities, deadlines, and clear ownership.",
    },
    {
      number: "03",
      title: "Visible Progress",
      description:
        "Track task status and monitor project progress through a centralized dashboard.",
    },
    {
      number: "04",
      title: "Better Teamwork",
      description:
        "Help administrators, project managers, and team members work together in a shared workspace.",
    },
  ];

  const darkSection = {
    backgroundColor: "#101114",
    color: "#f5f5f5",
  };

  const mutedText = {
    color: "#a5a5ad",
  };

  const accentColor = "#a78bfa";

  return (
    <div style={{ ...darkSection, minHeight: "100vh" }}>
      {/* Navigation */}
      <nav
        className="navbar navbar-expand-lg navbar-dark sticky-top border-bottom border-secondary"
        style={{ backgroundColor: "#101114" }}
      >
        <div className="container py-2">
          <Link
            to="/"
            className="navbar-brand fw-bold fs-4 d-flex align-items-center gap-2"
          >
            <span
              className="rounded-3 d-inline-flex align-items-center justify-content-center fw-bold"
              style={{
                width: "38px",
                height: "38px",
                backgroundColor: accentColor,
                color: "#17131f",
              }}
            >
              T
            </span>
            TeamFlow
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#landingNavbar"
            aria-controls="landingNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            className="collapse navbar-collapse"
            id="landingNavbar"
          >
            <div className="navbar-nav mx-auto gap-lg-4">
              <a className="nav-link text-light" href="#home">
                Home
              </a>
              <a className="nav-link text-light" href="#features">
                Features
              </a>
              <a className="nav-link text-light" href="#about">
                About
              </a>
            </div>

            <Link
              to="/login"
              className="btn btn-outline-light rounded-pill px-4 mt-3 mt-lg-0"
            >
              Login →
            </Link>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero */}
        <section
          id="home"
          className="container py-5"
          style={{ scrollMarginTop: "85px" }}
        >
          <div className="row align-items-center g-5 py-lg-5">
            <div className="col-lg-6">
              <span
                className="small fw-semibold"
                style={{ color: accentColor, letterSpacing: "2px" }}
              >
                YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
              </span>

              <h1 className="display-3 fw-bold mt-4 mb-4">
                Bring your team's work{" "}
                <span style={{ color: accentColor }}>together.</span>
              </h1>

              <p className="fs-5 mb-4" style={mutedText}>
                Plan projects, manage tasks, and keep your team
                connected. Everything you need to move work forward,
                all in one place.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="btn btn-lg rounded-pill px-4 fw-semibold"
                  style={{
                    backgroundColor: accentColor,
                    color: "#17131f",
                  }}
                >
                  Get Started →
                </Link>

                <a
                  href="#features"
                  className="btn btn-lg btn-outline-light rounded-pill px-4"
                >
                  Explore Features
                </a>
              </div>

              <p className="mt-4 small" style={mutedText}>
                <span style={{ color: accentColor }}>●</span>{" "}
                One workspace. Better teamwork.
              </p>
            </div>

            {/* Workspace Preview */}
            <div className="col-lg-6">
              <div
                className="rounded-4 border border-secondary p-3 shadow-lg"
                style={{ backgroundColor: "#191a20" }}
              >
                <div className="d-flex justify-content-between align-items-center border-bottom border-secondary pb-3 mb-3">
                  <div className="d-flex gap-2">
                    <span className="rounded-circle bg-danger" style={{ width: 9, height: 9 }}></span>
                    <span className="rounded-circle bg-warning" style={{ width: 9, height: 9 }}></span>
                    <span className="rounded-circle bg-success" style={{ width: 9, height: 9 }}></span>
                  </div>
                  <small style={mutedText}>TEAMFLOW WORKSPACE</small>
                </div>

                <div className="row g-0">
                  <div
                    className="col-2 border-end border-secondary text-center py-3"
                    style={{ color: accentColor }}
                  >
                    <div className="fw-bold fs-4 mb-4">T</div>
                    <div className="mb-4">▦</div>
                    <div className="mb-4">▤</div>
                    <div className="mb-4">✓</div>
                    <div>♧</div>
                  </div>

                  <div className="col-10 p-3">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <div>
                        <small style={{ color: accentColor }}>
                          WORKSPACE OVERVIEW
                        </small>
                        <h5 className="fw-bold mt-1 mb-0">
                          Good work starts here.
                        </h5>
                      </div>
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                        style={{
                          width: 38,
                          height: 38,
                          backgroundColor: "#34313f",
                          color: accentColor,
                        }}
                      >
                        A
                      </div>
                    </div>

                    <div className="row g-2 mb-4">
                      <div className="col-6">
                        <div
                          className="rounded-3 p-3"
                          style={{ backgroundColor: "#25262d" }}
                        >
                          <small style={mutedText}>Projects</small>
                          <h3 className="fw-bold mt-2 mb-0">12</h3>
                          <small style={mutedText}>Active projects</small>
                        </div>
                      </div>

                      <div className="col-6">
                        <div
                          className="rounded-3 p-3"
                          style={{ backgroundColor: "#25262d" }}
                        >
                          <small style={mutedText}>Tasks</small>
                          <h3 className="fw-bold mt-2 mb-0">48</h3>
                          <small style={mutedText}>Tasks in progress</small>
                        </div>
                      </div>
                    </div>

                    <div
                      className="rounded-3 p-3"
                      style={{ backgroundColor: "#25262d" }}
                    >
                      <div className="d-flex justify-content-between mb-3">
                        <strong>Project Progress</strong>
                        <small style={mutedText}>Overview</small>
                      </div>

                      {[
                        ["Website Redesign", "Design & Development", 75],
                        ["Mobile Application", "Product Development", 55],
                        ["Marketing Campaign", "Marketing Team", 90],
                      ].map(([name, category, progress]) => (
                        <div className="mb-3" key={name}>
                          <div className="d-flex justify-content-between">
                            <div>
                              <small className="fw-semibold">{name}</small>
                              <div>
                                <small style={mutedText}>{category}</small>
                              </div>
                            </div>
                            <small style={{ color: accentColor }}>
                              {progress}%
                            </small>
                          </div>

                          <div
                            className="progress mt-2"
                            style={{ height: "6px", backgroundColor: "#41414a" }}
                          >
                            <div
                              className="progress-bar"
                              role="progressbar"
                              style={{
                                width: `${progress}%`,
                                backgroundColor: accentColor,
                              }}
                              aria-valuenow={progress}
                              aria-valuemin="0"
                              aria-valuemax="100"
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="rounded-3 shadow p-3 mt-3 ms-auto"
                style={{
                  backgroundColor: "#292532",
                  maxWidth: "270px",
                }}
              >
                <strong style={{ color: accentColor }}>
                  ✓ Progress made simple
                </strong>
                <div className="small mt-1" style={mutedText}>
                  Keep every task moving.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="py-5"
          style={{
            ...darkSection,
            backgroundColor: "#17181d",
            scrollMarginTop: "85px",
          }}
        >
          <div className="container py-lg-5">
            <div className="text-center mb-5">
              <span
                className="small fw-semibold"
                style={{ color: accentColor, letterSpacing: "2px" }}
              >
                WHAT YOU CAN DO
              </span>

              <h2 className="display-6 fw-bold mt-3">
                Everything your team needs.
              </h2>

              <p className="mx-auto mt-3" style={{ ...mutedText, maxWidth: "600px" }}>
                Simple tools to organize work, manage responsibilities,
                and achieve goals together.
              </p>
            </div>

            <div className="row g-4">
              {features.map((feature) => (
                <div className="col-md-6 col-lg-3" key={feature.number}>
                  <article
                    className="card h-100 border-secondary rounded-4"
                    style={{ backgroundColor: "#202127", color: "#f5f5f5" }}
                  >
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <span
                          className="fs-3 fw-bold"
                          style={{ color: accentColor }}
                        >
                          {feature.icon}
                        </span>
                        <small style={mutedText}>{feature.number}</small>
                      </div>

                      <h5 className="fw-bold">{feature.title}</h5>

                      <p className="mb-0 mt-3" style={mutedText}>
                        {feature.description}
                      </p>

                      <div
                        className="text-end mt-4 fs-5"
                        style={{ color: accentColor }}
                      >
                        ↗
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="container py-5"
          style={{ scrollMarginTop: "85px" }}
        >
          <div className="py-lg-5">
            <span
              className="small fw-semibold"
              style={{ color: accentColor, letterSpacing: "2px" }}
            >
              ABOUT TEAMFLOW
            </span>

            <h2 className="display-5 fw-bold mt-3 mb-4">
              A better way to plan, manage, and{" "}
              <span style={{ color: accentColor }}>achieve.</span>
            </h2>

            <p style={mutedText}>
              TeamFlow is a project and task management platform designed
              to help teams organize their work, coordinate responsibilities,
              and achieve project goals more efficiently.
            </p>

            <p style={mutedText}>
              Managing a project involves more than simply assigning tasks.
              Teams need a clear understanding of their responsibilities,
              deadlines, progress, and priorities. TeamFlow brings these
              essential activities together in one organized workspace.
            </p>

            <div className="row g-4 mt-4">
              {aboutPoints.map((point) => (
                <div className="col-md-6" key={point.number}>
                  <div className="d-flex gap-3">
                    <span
                      className="fw-bold fs-5"
                      style={{ color: accentColor }}
                    >
                      {point.number}
                    </span>

                    <div>
                      <h5 className="fw-bold">{point.title}</h5>
                      <p className="mb-0" style={mutedText}>
                        {point.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="rounded-4 p-4 p-lg-5 mt-5 d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-4"
              style={{ backgroundColor: "#202127" }}
            >
              <div>
                <h4 className="fw-bold">
                  One platform. Every project. A team moving forward.
                </h4>
                <p className="mb-0" style={mutedText}>
                  Bring structure to your workflow and make every project
                  easier to manage with TeamFlow.
                </p>
              </div>

              <Link
                to="/login"
                className="btn rounded-pill px-4 py-2 fw-semibold flex-shrink-0"
                style={{
                  backgroundColor: accentColor,
                  color: "#17131f",
                }}
              >
                Enter TeamFlow →
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="border-top border-secondary py-4"
        style={{ backgroundColor: "#101114" }}
      >
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <Link
            to="/"
            className="text-decoration-none fw-bold fs-5 text-light"
          >
            <span style={{ color: accentColor }}>T</span> TeamFlow
          </Link>

          <span className="small" style={mutedText}>
            Organize better. Achieve more.
          </span>

          <span className="small" style={mutedText}>
            © 2026 TeamFlow
          </span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
