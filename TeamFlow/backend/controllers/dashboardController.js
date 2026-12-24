
const User = require("../models/userModel");
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const Task = require("../models/taskModel");

const getTodayStart = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const dateParts = {};

    parts.forEach(({ type, value }) => {
        if (type !== "literal") {
            dateParts[type] = value;
        }
    });

    const today = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;

    return new Date(`${today}T00:00:00.000Z`);
};

const getAdminDashboard = async (req, res, next) => {
    try {
        const employeeFilter = {
            role: { $ne: "Admin" }
        };

        const [
            totalUsers,
            activeUsers,
            totalProjects,
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks
        ] = await Promise.all([
            User.countDocuments(employeeFilter),
            User.countDocuments({
                ...employeeFilter,
                isActive: true
            }),
            Project.countDocuments(),
            Task.countDocuments(),
            Task.countDocuments({ status: "To Do" }),
            Task.countDocuments({ status: "In Progress" }),
            Task.countDocuments({ status: "Completed" })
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
            projectManager: req.user._id
        }).select("_id status");

        const projectIds = projects.map(project => project._id);

        const taskFilter = {
            projectId: { $in: projectIds }
        };

        const todayStart = getTodayStart();

        const [
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks,
            highPriorityTasks,
            overdueTasks
        ] = await Promise.all([
            Task.countDocuments(taskFilter),
            Task.countDocuments({
                ...taskFilter,
                status: "To Do"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "In Progress"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "Completed"
            }),
            Task.countDocuments({
                ...taskFilter,
                priority: "High",
                status: { $ne: "Completed" }
            }),
            Task.countDocuments({
                ...taskFilter,
                currentDeadline: { $lt: todayStart },
                status: { $ne: "Completed" }
            })
        ]);

        const projectStatus = {
            notStarted: projects.filter(
                project => project.status === "Not Started"
            ).length,
            inProgress: projects.filter(
                project => project.status === "In Progress"
            ).length,
            completed: projects.filter(
                project => project.status === "Completed"
            ).length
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
        const memberships = await ProjectMember.find({
            userId: req.user._id,
            removedAt: null
        }).select("projectId");

        const projectIds = [
            ...new Set(
                memberships.map(member => member.projectId.toString())
            )
        ];

        const taskFilter = {
            assignedTo: req.user._id,
            projectId: { $in: projectIds }
        };

        const todayStart = getTodayStart();

        const [
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks
        ] = await Promise.all([
            Task.countDocuments(taskFilter),
            Task.countDocuments({
                ...taskFilter,
                status: "To Do"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "In Progress"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "Completed"
            }),
            Task.countDocuments({
                ...taskFilter,
                currentDeadline: { $lt: todayStart },
                status: { $ne: "Completed" }
            })
        ]);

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
