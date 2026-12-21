
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const User = require("../models/userModel");
const Activity = require("../models/activityModel");

const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            project,
            assignedTo,
            priority,
            deadline
        } = req.body;

        if (!title || !project || !assignedTo || !deadline) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        if (req.user.role === "Team Member") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const projectData = await Project.findById(project);

        if (!projectData) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (
            req.user.role === "Project Manager" &&
            projectData.manager.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const assignedUser = await User.findById(assignedTo);

        if (!assignedUser || assignedUser.role !== "Team Member") {
            return res.status(400).json({
                message: "Invalid Team Member"
            });
        }

        const task = await Task.create({
            title,
            description,
            project,
            assignedTo,
            assignedBy: req.user.id,
            priority,
            deadline
        });

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: "Task Created",
            details: `Task "${task.title}" was created`
        });

        res.status(201).json({
            message: "Task created successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getTasks = async (req, res) => {
    try {
        let filter = {};

        if (req.user.role === "Team Member") {
            filter.assignedTo = req.user.id;
        }

        if (req.user.role === "Project Manager") {
            const projects = await Project.find({
                manager: req.user.id
            }).select("_id");

            filter.project = {
                $in: projects.map(project => project._id)
            };
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.priority) {
            filter.priority = req.query.priority;
        }

        if (req.query.search) {
            filter.title = {
                $regex: req.query.search,
                $options: "i"
            };
        }

        const tasks = await Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email profileImage")
            .populate("assignedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("project", "name manager")
            .populate("assignedTo", "name email profileImage")
            .populate("assignedBy", "name email");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (
            req.user.role === "Team Member" &&
            task.assignedTo._id.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        if (
            req.user.role === "Project Manager" &&
            task.project.manager.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await Project.findById(task.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (
            req.user.role === "Project Manager" &&
            project.manager.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        const changes = [];

        if (req.user.role === "Team Member") {
            if (task.assignedTo.toString() !== req.user.id) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }

            const allowedFields = ["status"];

            if (
                Object.keys(req.body).some(
                    field => !allowedFields.includes(field)
                )
            ) {
                return res.status(403).json({
                    message: "Team Members can only update task status"
                });
            }

            if (req.body.status !== undefined) {
                changes.push(
                    `Status changed from "${task.status}" to "${req.body.status}"`
                );

                task.status = req.body.status;
            }
        } else {
            const {
                title,
                description,
                assignedTo,
                priority,
                deadline,
                status
            } = req.body;

            if (title !== undefined && title !== task.title) {
                changes.push("Task title updated");
                task.title = title;
            }

            if (
                description !== undefined &&
                description !== task.description
            ) {
                changes.push("Task description updated");
                task.description = description;
            }

            if (priority !== undefined && priority !== task.priority) {
                changes.push(
                    `Priority changed from "${task.priority}" to "${priority}"`
                );

                task.priority = priority;
            }

            if (deadline !== undefined) {
                changes.push("Task deadline updated");
                task.deadline = deadline;
            }

            if (status !== undefined && status !== task.status) {
                changes.push(
                    `Status changed from "${task.status}" to "${status}"`
                );

                task.status = status;
            }

            if (assignedTo) {
                const user = await User.findById(assignedTo);

                if (!user || user.role !== "Team Member") {
                    return res.status(400).json({
                        message: "Invalid Team Member"
                    });
                }

                if (task.assignedTo.toString() !== assignedTo) {
                    changes.push(
                        "Task reassigned to another Team Member"
                    );

                    task.assignedTo = assignedTo;
                }
            }
        }

        await task.save();

        if (changes.length > 0) {
            await Activity.create({
                task: task._id,
                user: req.user.id,
                action: "Task Updated",
                details: changes.join("; ")
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (req.user.role === "Team Member") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        if (req.user.role === "Project Manager") {
            const project = await Project.findById(task.project);

            if (
                !project ||
                project.manager.toString() !== req.user.id
            ) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }
        }

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: "Task Deleted",
            details: `Task "${task.title}" was deleted`
        });

        await Task.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};
