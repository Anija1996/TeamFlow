
const User = require("../models/userModel");
const Project = require("../models/projectModel");
const Task = require("../models/taskModel");

const getAdminDashboard = async (req, res, next) => {
    try {
        const [
            totalUsers,
            activeUsers,
            totalProjects,
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isActive: true }),
            Project.countDocuments({ isActive: true }),
            Task.countDocuments({ isActive: true }),
            Task.countDocuments({ isActive: true, status: "To Do" }),
            Task.countDocuments({ isActive: true, status: "In Progress" }),
            Task.countDocuments({ isActive: true, status: "Completed" })
        ]);

        res.status(200).json({
            success: true,
            message: "Admin dashboard retrieved successfully.",
            data: {
                totalUsers,
                activeUsers,
                inactiveUsers: totalUsers - activeUsers,
                totalProjects,
                totalTasks,
                taskStatus: {
                    todo: todoTasks,
                    inProgress: inProgressTasks,
                    completed: completedTasks
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

const getProjectManagerDashboard = async (req, res, next) => {
    try {
        const projects = await Project.find({
            projectManager: req.user._id,
            isActive: true
        }).select("_id status");

        const projectIds = projects.map(project => project._id);

        const activeTaskFilter = {
            projectId: { $in: projectIds },
            isActive: true
        };

        const [
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks,
            highPriorityTasks,
            overdueTasks
        ] = await Promise.all([
            Task.countDocuments(activeTaskFilter),
            Task.countDocuments({
                ...activeTaskFilter,
                status: "To Do"
            }),
            Task.countDocuments({
                ...activeTaskFilter,
                status: "In Progress"
            }),
            Task.countDocuments({
                ...activeTaskFilter,
                status: "Completed"
            }),
            Task.countDocuments({
                ...activeTaskFilter,
                priority: "High",
                status: { $ne: "Completed" }
            }),
            Task.countDocuments({
                ...activeTaskFilter,
                currentDeadline: { $lt: new Date() },
                status: { $ne: "Completed" }
            })
        ]);

        const projectStatus = {
            notStarted: projects.filter(project => project.status === "Not Started").length,
            inProgress: projects.filter(project => project.status === "In Progress").length,
            completed: projects.filter(project => project.status === "Completed").length
        };

        res.status(200).json({
            success: true,
            message: "Project Manager dashboard retrieved successfully.",
            data: {
                totalProjects: projects.length,
                projectStatus,
                totalTasks,
                taskStatus: {
                    todo: todoTasks,
                    inProgress: inProgressTasks,
                    completed: completedTasks
                },
                highPriorityTasks,
                overdueTasks
            }
        });
    } catch (error) {
        next(error);
    }
};

const getTeamMemberDashboard = async (req, res, next) => {
    try {
        const activeProjects = await Project.find({
            isActive: true
        }).select("_id");

        const activeProjectIds = activeProjects.map(project => project._id);

        const assignedTasks = await Task.find({
            assignedTo: req.user._id,
            isActive: true,
            projectId: { $in: activeProjectIds }
        });

        const totalTasks = assignedTasks.length;

        const todoTasks = assignedTasks.filter(
            task => task.status === "To Do"
        ).length;

        const inProgressTasks = assignedTasks.filter(
            task => task.status === "In Progress"
        ).length;

        const completedTasks = assignedTasks.filter(
            task => task.status === "Completed"
        ).length;

        const overdueTasks = assignedTasks.filter(
            task =>
                task.currentDeadline < new Date() &&
                task.status !== "Completed"
        ).length;

        const projectIds = [
            ...new Set(
                assignedTasks.map(task => task.projectId.toString())
            )
        ];

        res.status(200).json({
            success: true,
            message: "Team Member dashboard retrieved successfully.",
            data: {
                totalAssignedTasks: totalTasks,
                taskStatus: {
                    todo: todoTasks,
                    inProgress: inProgressTasks,
                    completed: completedTasks
                },
                overdueTasks,
                totalProjects: projectIds.length
            }
        });
    } catch (error) {
        next(error);
    }
};

const getDashboard = async (req, res, next) => {
    try {
        if (req.user.role === "Admin") {
            return getAdminDashboard(req, res, next);
        }

        if (req.user.role === "Project Manager") {
            return getProjectManagerDashboard(req, res, next);
        }

        if (req.user.role === "Team Member") {
            return getTeamMemberDashboard(req, res, next);
        }

        return res.status(403).json({
            success: false,
            message: "Invalid user role."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboard
};
