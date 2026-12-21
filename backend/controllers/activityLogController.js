
const ActivityLog = require("../models/activityLogModel");
const Project = require("../models/projectModel");
const Task = require("../models/taskModel");

const getProjectActivities = async (req, res, next) => {
    try {
        const { projectId } = req.params;

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        let filter = { projectId };

        if (req.user.role === "Project Manager") {
            if (project.projectManager.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot view this project's activity history."
                });
            }
        } else if (req.user.role === "Team Member") {
            if (!project.isActive) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot view activity for an inactive project."
                });
            }

            const assignedTasks = await Task.find({
                projectId,
                assignedTo: req.user._id,
                isActive: true
            }).distinct("_id");

            if (assignedTasks.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot view this project's activity history."
                });
            }

            filter.taskId = { $in: assignedTasks };
        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const activities = await ActivityLog.find(filter)
            .populate("performedBy", "name email role")
            .populate("taskId", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Project activity history retrieved successfully.",
            data: activities
        });
    } catch (error) {
        next(error);
    }
};

const getTaskActivities = async (req, res, next) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        const project = await Project.findById(task.projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Associated project not found."
            });
        }

        if (req.user.role === "Project Manager") {
            if (project.projectManager.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot view this task's activity history."
                });
            }
        } else if (req.user.role === "Team Member") {
            if (
                !task.isActive ||
                !project.isActive ||
                !task.assignedTo ||
                task.assignedTo.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You can view activity only for your active assigned tasks."
                });
            }
        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const activities = await ActivityLog.find({ taskId })
            .populate("performedBy", "name email role")
            .populate("taskId", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Task activity history retrieved successfully.",
            data: activities
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProjectActivities,
    getTaskActivities
};
