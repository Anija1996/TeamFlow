import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "../Pages/LoginPage";
import ForgotPasswordPage from "../Pages/ForgotPasswordPage";
import ResetPasswordPage from "../Pages/ResetPasswordPage";
import DashboardPage from "../Pages/DashboardPage";
import ProjectsPage from "../Pages/ProjectsPage";
import ProjectDetailsPage from "../Pages/ProjectDetailsPage";
import TasksPage from "../Pages/TasksPage";
import TaskDetailsPage from "../Pages/TaskDetailsPage";
import UserManagement from "../Pages/UserManagement";
import ProfilePage from "../Pages/ProfilePage";
import EditProfilePage from "../Pages/EditProfilePage";
import ChangePasswordPage from "../Pages/ChangePasswordPage";
import MainLayout from "../components/Layout/MainLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";
import ActivityHistoryPage from "../Pages/ActivityHistoryPage";
import NotFound from "../Pages/NotFound";


function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailsPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/tasks/:id" element={<TaskDetailsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/edit-profile" element={<EditProfilePage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />

        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
      </Route>

        
        <Route
            path="/activity-history"
            element={<ActivityHistoryPage />}
        />

      <Route 
        path="*" 
        element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;