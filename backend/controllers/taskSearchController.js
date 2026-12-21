
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const User = require("../models/userModel");

const searchTasks = async (req, res, next) => {
    try {
        const { search, status, priority } = req.query;

        const filter = {};

        if (search && search.trim()) {
            const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            const searchRegex = new RegExp(escapedSearch, "i");

            const projects = await Project.find({
                projectName: searchRegex
            }).select("_id");

            const users = await User.find({
                name: searchRegex
            }).select("_id");

            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { projectId: { $in: projects.map(project => project._id) } },
                { assignedTo: { $in: users.map(user => user._id) } }
            ];
        }

        if (status) {
            const validStatuses = ["To Do", "In Progress", "Completed"];

            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task status."
                });
            }

            filter.status = status;
        }

        if (priority) {
            const validPriorities = ["Low", "Medium", "High"];

            if (!validPriorities.includes(priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task priority."
                });
            }

            filter.priority = priority;
        }

        if (req.user.role === "Project Manager") {
            const projects = await Project.find({
                projectManager: req.user._id
            }).select("_id");

            filter.projectId = {
                $in: projects.map(project => project._id)
            };

        } else if (req.user.role === "Team Member") {

            filter.assignedTo = req.user._id;

        } else if (req.user.role !== "Admin") {

            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const tasks = await Task.find(filter)
            .populate("projectId", "projectName")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Tasks retrieved successfully.",
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    searchTasks
};
