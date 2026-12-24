import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "../common/Footer";

function MainLayout() {
  return (
    <div className="min-vh-100 d-flex flex-column">
      <div className="teamflow-layout flex-grow-1">
        <Sidebar />

        <div className="teamflow-content">
          <Topbar />

          <main className="teamflow-main">
            <Outlet />
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default MainLayout;