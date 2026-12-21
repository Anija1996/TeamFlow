const Comment = require("../models/commentModel");
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");

const checkTaskAccess = async (task, user) => {
    if (user.role === "Admin") {
        return true;
    }

    const project = await Project.findById(task.project);

    if (!project || project.isArchived || task.isArchived) {
        return false;
    }

    if (user.role === "Team Member") {
        return task.assignedTo.toString() === user.id;
    }

    if (user.role === "Project Manager") {
        return project.manager.toString() === user.id;
    }

    return false;
};

const addComment = async (req, res) => {
    try {
        if (req.user.role === "Admin") {
            return res.status(403).json({
                message: "Admins can view comments but cannot add comments."
            });
        }

        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty."
            });
        }

        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        const hasAccess = await checkTaskAccess(task, req.user);

        if (!hasAccess) {
            return res.status(403).json({
                message: "You do not have permission to comment on this task."
            });
        }

        const comment = await Comment.create({
            task: task._id,
            user: req.user.id,
            text: text.trim()
        });

        await comment.populate("user", "name email profileImage");

        return res.status(201).json({
            message: "Comment added successfully.",
            comment
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

const getComments = async (req, res) => {
    try {
        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        const hasAccess = await checkTaskAccess(task, req.user);

        if (!hasAccess) {
            return res.status(403).json({
                message: "You do not have permission to view these comments."
            });
        }

        const comments = await Comment.find({
            task: task._id
        })
            .populate("user", "name email profileImage")
            .sort({ createdAt: 1 });

        return res.status(200).json(comments);
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addComment,
    getComments
};