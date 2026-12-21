
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const User = require("../models/userModel");
const Activity = require("../models/activityModel");

const createTask = async (req, res) => {
    try {
        if (req.user.role !== "Project Manager") {
            return res.status(403).json({
                message: "Only Project Managers can create tasks"
            });
        }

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

        const projectData = await Project.findOne({
            _id: project,
            manager: req.user.id,
            isArchived: false
        });

        if (!projectData) {
            return res.status(404).json({
                message: "Project not found or access denied"
            });
        }

        const assignedUser = await User.findOne({
            _id: assignedTo,
            role: "Team Member",
            isActive: true
        });

        if (!assignedUser) {
            return res.status(400).json({
                message: "Invalid or inactive Team Member"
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
        const filter = {
            isArchived: false
        };

        if (req.user.role === "Project Manager") {
            const projects = await Project.find({
                manager: req.user.id,
                isArchived: false
            }).select("_id");

            filter.project = {
                $in: projects.map(project => project._id)
            };
        }

        if (req.user.role === "Team Member") {
            filter.assignedTo = req.user.id;

            const projects = await Project.find({
                isArchived: false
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
        const task = await Task.findOne({
            _id: req.params.id,
            isArchived: false
        })
            .populate("project", "name manager isArchived")
            .populate("assignedTo", "name email profileImage")
            .populate("assignedBy", "name email");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        if (!task.project || task.project.isArchived) {
            return res.status(404).json({
                message: "Project not found"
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

        if (
            req.user.role === "Team Member" &&
            task.assignedTo._id.toString() !== req.user.id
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
        if (req.user.role === "Admin") {
            return res.status(403).json({
                message: "Admin can only view tasks"
            });
        }

        const task = await Task.findOne({
            _id: req.params.id,
            isArchived: false
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await Project.findOne({
            _id: task.project,
            isArchived: false
        });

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
                if (
                    !["To Do", "In Progress", "Completed"].includes(
                        req.body.status
                    )
                ) {
                    return res.status(400).json({
                        message: "Invalid task status"
                    });
                }

                if (req.body.status !== task.status) {
                    changes.push(
                        `Status changed from "${task.status}" to "${req.body.status}"`
                    );

                    task.status = req.body.status;
                }
            }
        } else if (req.user.role === "Project Manager") {
            const {
                title,
                description,
                assignedTo,
                priority,
                deadline,
                status
            } = req.body;

            if (title !== undefined && title !== task.title) {
                task.title = title;
                changes.push("Task title updated");
            }

            if (description !== undefined && description !== task.description) {
                task.description = description;
                changes.push("Task description updated");
            }

            if (priority !== undefined && priority !== task.priority) {
                task.priority = priority;
                changes.push(
                    `Priority changed from "${task.priority}" to "${priority}"`
                );
            }

            if (deadline !== undefined) {
                task.deadline = deadline;
                changes.push("Task deadline updated");
            }

            if (status !== undefined && status !== task.status) {
                if (
                    !["To Do", "In Progress", "Completed"].includes(status)
                ) {
                    return res.status(400).json({
                        message: "Invalid task status"
                    });
                }

                changes.push(
                    `Status changed from "${task.status}" to "${status}"`
                );

                task.status = status;
            }

            if (assignedTo && task.assignedTo.toString() !== assignedTo) {
                const user = await User.findOne({
                    _id: assignedTo,
                    role: "Team Member",
                    isActive: true
                });

                if (!user) {
                    return res.status(400).json({
                        message: "Invalid or inactive Team Member"
                    });
                }

                task.assignedTo = assignedTo;
                changes.push("Task reassigned to another Team Member");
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

const archiveTask = async (req, res) => {
    try {
        if (req.user.role !== "Project Manager") {
            return res.status(403).json({
                message: "Only Project Managers can archive tasks"
            });
        }

        const task = await Task.findOne({
            _id: req.params.id,
            isArchived: false
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const project = await Project.findOne({
            _id: task.project,
            manager: req.user.id,
            isArchived: false
        });

        if (!project) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        task.isArchived = true;
        task.archivedAt = new Date();
        task.archivedBy = req.user.id;

        await task.save();

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: "Task Archived",
            details: `Task "${task.title}" was archived`
        });

        res.status(200).json({
            message: "Task archived successfully",
            task
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const restoreTask = async (req, res) => {
    try {
        if (req.user.role !== "Project Manager") {
            return res.status(403).json({
                message: "Only Project Managers can restore tasks"
            });
        }

        const task = await Task.findOne({
            _id: req.params.id,
            isArchived: true
        });

        if (!task) {
            return res.status(404).json({
                message: "Archived task not found"
            });
        }

        const project = await Project.findOne({
            _id: task.project,
            manager: req.user.id,
            isArchived: false
        });

        if (!project) {
            return res.status(403).json({
                message: "Restore the project first or check your access"
            });
        }

        task.isArchived = false;
        task.archivedAt = null;
        task.archivedBy = null;

        await task.save();

        await Activity.create({
            task: task._id,
            user: req.user.id,
            action: "Task Restored",
            details: `Task "${task.title}" was restored`
        });

        res.status(200).json({
            message: "Task restored successfully",
            task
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
    archiveTask,
    restoreTask
};
