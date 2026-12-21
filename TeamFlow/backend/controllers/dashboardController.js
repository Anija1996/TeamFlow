
const User = require("../models/userModel");
const Project = require("../models/projectModel");
const Task = require("../models/taskModel");

const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        let stats = {};

        if (role === "Admin") {
            const [
                totalUsers,
                totalManagers,
                totalMembers,
                totalProjects,
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            ] = await Promise.all([
                User.countDocuments({ role: { $ne: "Admin" } }),
                User.countDocuments({ role: "Project Manager" }),
                User.countDocuments({ role: "Team Member" }),
                Project.countDocuments(),
                Task.countDocuments(),
                Task.countDocuments({ status: "Completed" }),
                Task.countDocuments({ status: "To Do" }),
                Task.countDocuments({ status: "In Progress" })
            ]);

            stats = {
                totalUsers,
                totalManagers,
                totalMembers,
                totalProjects,
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            };
        }

        else if (role === "Project Manager") {
            const projects = await Project.find({
                manager: userId
            }).select("_id");

            const projectIds = projects.map(project => project._id);

            const [
                totalProjects,
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            ] = await Promise.all([
                Project.countDocuments({ manager: userId }),
                Task.countDocuments({ project: { $in: projectIds } }),
                Task.countDocuments({
                    project: { $in: projectIds },
                    status: "Completed"
                }),
                Task.countDocuments({
                    project: { $in: projectIds },
                    status: "To Do"
                }),
                Task.countDocuments({
                    project: { $in: projectIds },
                    status: "In Progress"
                })
            ]);

            stats = {
                totalProjects,
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            };
        }

        else if (role === "Team Member") {
            const [
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            ] = await Promise.all([
                Task.countDocuments({ assignedTo: userId }),
                Task.countDocuments({
                    assignedTo: userId,
                    status: "Completed"
                }),
                Task.countDocuments({
                    assignedTo: userId,
                    status: "To Do"
                }),
                Task.countDocuments({
                    assignedTo: userId,
                    status: "In Progress"
                })
            ]);

            stats = {
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            };
        }

        res.status(200).json(stats);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};
