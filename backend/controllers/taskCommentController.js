
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const TaskComment = require("../models/taskCommentModel");
const ActivityLog = require("../models/activityLogModel");

const checkTaskAccess = async (task, user) => {
    if (!task.isActive) {
        return false;
    }

    const project = await Project.findById(task.projectId);

    if (!project || !project.isActive) {
        return false;
    }

    if (user.role === "Admin") {
        return true;
    }

    if (user.role === "Project Manager") {
        return project.projectManager.toString() === user._id.toString();
    }

    if (user.role === "Team Member") {
        return task.assignedTo &&
            task.assignedTo.toString() === user._id.toString();
    }

    return false;
};

const addComment = async (req, res, next) => {
    try {
        const { taskId } = req.params;
        const { comment } = req.body;

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment is required."
            });
        }

        if (req.user.role === "Admin") {
            return res.status(403).json({
                success: false,
                message: "Admin can view comments but cannot add comments."
            });
        }

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        const hasAccess = await checkTaskAccess(task, req.user);

        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to comment on this task."
            });
        }

        const newComment = await TaskComment.create({
            taskId,
            userId: req.user._id,
            comment: comment.trim()
        });

        await ActivityLog.create({
            projectId: task.projectId,
            taskId: task._id,
            performedBy: req.user._id,
            activityType: "COMMENT_ADDED",
            description: `A comment was added to task "${task.title}".`
        });

        const populatedComment = await TaskComment.findById(newComment._id)
            .populate("userId", "name email role");

        res.status(201).json({
            success: true,
            message: "Comment added successfully.",
            data: populatedComment
        });
    } catch (error) {
        next(error);
    }
};

const getTaskComments = async (req, res, next) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        const hasAccess = await checkTaskAccess(task, req.user);

        if (!hasAccess) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to view these comments."
            });
        }

        const comments = await TaskComment.find({ taskId })
            .populate("userId", "name email role")
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            message: "Comments retrieved successfully.",
            data: comments
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addComment,
    getTaskComments
};
