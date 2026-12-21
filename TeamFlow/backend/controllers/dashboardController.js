const User = require("../models/userModel");
const Project = require("../models/projectModel");
const Task = require("../models/taskModel");

const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        let stats = {};

        if (role === "Admin") {
            const activeProjects = await Project.find({
                isArchived: false
            }).select("_id");

            const projectIds = activeProjects.map(project => project._id);

            const taskFilter = {
                isArchived: false,
                project: { $in: projectIds }
            };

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
                User.countDocuments({
                    role: { $ne: "Admin" },
                    isActive: true
                }),
                User.countDocuments({
                    role: "Project Manager",
                    isActive: true
                }),
                User.countDocuments({
                    role: "Team Member",
                    isActive: true
                }),
                Project.countDocuments({ isArchived: false }),
                Task.countDocuments(taskFilter),
                Task.countDocuments({
                    ...taskFilter,
                    status: "Completed"
                }),
                Task.countDocuments({
                    ...taskFilter,
                    status: "To Do"
                }),
                Task.countDocuments({
                    ...taskFilter,
                    status: "In Progress"
                })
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
                manager: userId,
                isArchived: false
            }).select("_id");

            const projectIds = projects.map(project => project._id);

            const taskFilter = {
                project: { $in: projectIds },
                isArchived: false
            };

            const [
                totalProjects,
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            ] = await Promise.all([
                Project.countDocuments({
                    manager: userId,
                    isArchived: false
                }),
                Task.countDocuments(taskFilter),
                Task.countDocuments({
                    ...taskFilter,
                    status: "Completed"
                }),
                Task.countDocuments({
                    ...taskFilter,
                    status: "To Do"
                }),
                Task.countDocuments({
                    ...taskFilter,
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
            const assignedProjectIds = await Task.distinct("project", {
                assignedTo: userId,
                isArchived: false
            });

            const activeProjects = await Project.find({
                _id: { $in: assignedProjectIds },
                isArchived: false
            }).select("_id");

            const projectIds = activeProjects.map(project => project._id);

            const taskFilter = {
                assignedTo: userId,
                project: { $in: projectIds },
                isArchived: false
            };

            const [
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks
            ] = await Promise.all([
                Task.countDocuments(taskFilter),
                Task.countDocuments({
                    ...taskFilter,
                    status: "Completed"
                }),
                Task.countDocuments({
                    ...taskFilter,
                    status: "To Do"
                }),
                Task.countDocuments({
                    ...taskFilter,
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

        return res.status(200).json(stats);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};