
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function MainLayout() {
  return (
    <div className="teamflow-layout">
      <Topbar />

      <div className="teamflow-body">
        <Sidebar />

        <main className="teamflow-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
