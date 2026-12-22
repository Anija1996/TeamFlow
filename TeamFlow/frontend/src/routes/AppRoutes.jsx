
import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import DashboardPage from "../pages/DashboardPage";
import ProjectsPage from "../pages/ProjectsPage";
import ProjectDetailsPage from "../pages/ProjectDetailsPage";
import TasksPage from "../pages/TasksPage";
import TaskDetailsPage from "../pages/TaskDetailsPage";
import UserManagement from "../pages/UserManagement";
import ProfilePage from "../pages/ProfilePage";
import EditProfilePage from "../pages/EditProfilePage";
import ChangePasswordPage from "../pages/ChangePasswordPage";
import ActivityHistoryPage from "../pages/ActivityHistoryPage";
import NotFound from "../pages/NotFound";
import MainLayout from "../components/Layout/MainLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";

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
        <Route path="/activity-history" element={<ActivityHistoryPage />} />

        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={["Admin"]}>
              <UserManagement />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
const bcrypt = require("bcrypt");
const User = require("../models/userModel");
const {
    isValidEmail,
    isStrongPassword,
    isValidPhone,
    passwordRequirements
} = require("../utils/validators");

const createUser = async (req, res, next) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            role,
            designation
        } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password and role are required."
            });
        }

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name cannot be empty."
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (!isStrongPassword(password)) {
            return res.status(400).json({
                success: false,
                message: passwordRequirements
            });
        }

        if (
            phone !== undefined &&
            phone !== null &&
            (
                typeof phone !== "string" ||
                (phone.trim() !== "" && !isValidPhone(phone.trim()))
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid 10-digit phone number."
            });
        }

        const allowedRoles = [
            "Admin",
            "Project Manager",
            "Team Member"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "A user with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: typeof phone === "string" ? phone.trim() : "",
            role,
            designation: typeof designation === "string"
                ? designation.trim()
                : ""
        });

        res.status(201).json({
            success: true,
            message: "User created successfully.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                designation: user.designation
            }
        });
    } catch (error) {
        next(error);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Users retrieved successfully.",
            data: users
        });
    } catch (error) {
        next(error);
    }
};

const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "User retrieved successfully.",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

const deactivateUser = async (req, res, next) => {
    try {
        if (req.user._id.toString() === req.params.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account."
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.isActive) {
            return res.status(400).json({
                success: false,
                message: "This user is already deactivated."
            });
        }

        user.isActive = false;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User deactivated successfully."
        });
    } catch (error) {
        next(error);
    }
};

const activateUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.isActive) {
            return res.status(400).json({
                success: false,
                message: "This user is already active."
            });
        }

        user.isActive = true;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User activated successfully."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    deactivateUser,
    activateUser
};