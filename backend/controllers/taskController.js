
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const User = require("../models/userModel");
const TaskComment = require("../models/taskCommentModel");
const ActivityLog = require("../models/activityLogModel");

const createTask = async (req, res, next) => {
    try {
        const {
            projectId,
            title,
            description,
            assignedTo,
            priority,
            originalDeadline
        } = req.body;

        if (!projectId || !title || !originalDeadline) {
            return res.status(400).json({
                success: false,
                message: "Project, title and deadline are required."
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.projectManager.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can create tasks only in your own projects."
            });
        }

        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Tasks cannot be created in an inactive project."
            });
        }

        if (new Date(originalDeadline) < new Date(project.startDate)) {
            return res.status(400).json({
                success: false,
                message: "Task deadline cannot be before the project start date."
            });
        }

        if (new Date(originalDeadline) > new Date(project.currentDeadline)) {
            return res.status(400).json({
                success: false,
                message: "Task deadline cannot be after the project deadline."
            });
        }

        if (assignedTo) {
            const user = await User.findOne({
                _id: assignedTo,
                role: "Team Member",
                isActive: true
            });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Active Team Member not found."
                });
            }

            const membership = await ProjectMember.findOne({
                projectId,
                userId: assignedTo,
                isActive: true
            });

            if (!membership) {
                return res.status(400).json({
                    success: false,
                    message: "The selected user is not an active member of this project."
                });
            }
        }

        const task = await Task.create({
            projectId,
            title,
            description,
            assignedTo: assignedTo || null,
            createdBy: req.user._id,
            priority: priority || "Medium",
            originalDeadline,
            currentDeadline: originalDeadline
        });

        await ActivityLog.create({
            projectId,
            taskId: task._id,
            performedBy: req.user._id,
            activityType: "TASK_CREATED",
            description: `Task "${task.title}" was created.`
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully.",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const getAllTasks = async (req, res, next) => {
    try {
        let filter = {
            isActive: true
        };

        if (req.user.role === "Project Manager") {
            const projects = await Project.find({
                projectManager: req.user._id,
                isActive: true
            }).select("_id");

            filter.projectId = {
                $in: projects.map(project => project._id)
            };
        } else if (req.user.role === "Team Member") {
            filter.assignedTo = req.user._id;

            const projects = await Project.find({
                isActive: true
            }).select("_id");

            filter.projectId = {
                $in: projects.map(project => project._id)
            };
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
            data: tasks
        });
    } catch (error) {
        next(error);
    }
};

const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("projectId", "projectName projectManager isActive")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email");

        if (!task || !task.isActive || !task.projectId.isActive) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        if (
            req.user.role === "Project Manager" &&
            task.projectId.projectManager.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this task."
            });
        }

        if (
            req.user.role === "Team Member" &&
            (!task.assignedTo ||
                task.assignedTo._id.toString() !== req.user._id.toString())
        ) {
            return res.status(403).json({
                success: false,
                message: "You can access only your assigned tasks."
            });
        }

        if (!["Admin", "Project Manager", "Team Member"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        res.status(200).json({
            success: true,
            message: "Task retrieved successfully.",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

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

        if (!task.isActive || !project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Inactive tasks or projects cannot be updated."
            });
        }

        if (req.user.role === "Team Member") {
            if (
                !task.assignedTo ||
                task.assignedTo.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You can update only your assigned tasks."
                });
            }

            const allowedFields = ["status"];
            const requestedFields = Object.keys(req.body);

            if (requestedFields.some(field => !allowedFields.includes(field))) {
                return res.status(403).json({
                    success: false,
                    message: "You can update only the task status."
                });
            }

            if (!["To Do", "In Progress", "Completed"].includes(req.body.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task status."
                });
            }

            const oldStatus = task.status;

            task.status = req.body.status;
            task.completedAt =
                task.status === "Completed" ? new Date() : null;

            await task.save();

            if (oldStatus !== task.status) {
                await ActivityLog.create({
                    projectId: task.projectId,
                    taskId: task._id,
                    performedBy: req.user._id,
                    activityType: "TASK_STATUS_UPDATED",
                    description: `Task "${task.title}" status changed from ${oldStatus} to ${task.status}.`,
                    oldValue: oldStatus,
                    newValue: task.status
                });
            }

            return res.status(200).json({
                success: true,
                message: "Task status updated successfully.",
                data: task
            });
        }

        if (
            req.user.role !== "Project Manager" ||
            project.projectManager.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot update this task."
            });
        }

        const allowedFields = [
            "title",
            "description",
            "assignedTo",
            "priority",
            "status",
            "originalDeadline",
            "currentDeadline"
        ];

        const oldValues = {};

        allowedFields.forEach(field => {
            oldValues[field] = task[field];
        });

        const oldAssignee = task.assignedTo
            ? task.assignedTo.toString()
            : null;

        if (
            req.body.assignedTo !== undefined &&
            req.body.assignedTo !== null &&
            req.body.assignedTo !== ""
        ) {
            const user = await User.findOne({
                _id: req.body.assignedTo,
                role: "Team Member",
                isActive: true
            });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Active Team Member not found."
                });
            }

            const membership = await ProjectMember.findOne({
                projectId: task.projectId,
                userId: req.body.assignedTo,
                isActive: true
            });

            if (!membership) {
                return res.status(400).json({
                    success: false,
                    message: "The selected user is not an active member of this project."
                });
            }
        }

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                task[field] = field === "assignedTo" && req.body[field] === ""
                    ? null
                    : req.body[field];
            }
        });

        if (!["Low", "Medium", "High"].includes(task.priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task priority."
            });
        }

        if (!["To Do", "In Progress", "Completed"].includes(task.status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status."
            });
        }

        if (
            new Date(task.originalDeadline) < new Date(project.startDate) ||
            new Date(task.currentDeadline) < new Date(project.startDate) ||
            new Date(task.currentDeadline) > new Date(project.currentDeadline)
        ) {
            return res.status(400).json({
                success: false,
                message: "Task deadlines must be within the project dates."
            });
        }

        task.completedAt =
            task.status === "Completed" ? task.completedAt || new Date() : null;

        await task.save();

        const activityTypes = {
            title: "TASK_TITLE_UPDATED",
            description: "TASK_DESCRIPTION_UPDATED",
            priority: "TASK_PRIORITY_UPDATED",
            status: "TASK_STATUS_UPDATED",
            originalDeadline: "TASK_ORIGINAL_DEADLINE_UPDATED",
            currentDeadline: "TASK_CURRENT_DEADLINE_UPDATED"
        };

        for (const field of Object.keys(activityTypes)) {
            if (req.body[field] === undefined) {
                continue;
            }

            const oldValue = oldValues[field];
            const newValue = task[field];

            const oldComparable = oldValue instanceof Date
                ? oldValue.getTime()
                : oldValue == null ? null : String(oldValue);

            const newComparable = newValue instanceof Date
                ? newValue.getTime()
                : newValue == null ? null : String(newValue);

            if (oldComparable !== newComparable) {
                await ActivityLog.create({
                    projectId: task.projectId,
                    taskId: task._id,
                    performedBy: req.user._id,
                    activityType: activityTypes[field],
                    description: `Task "${task.title}" ${field} was updated.`,
                    oldValue,
                    newValue
                });
            }
        }

        const newAssignee = task.assignedTo
            ? task.assignedTo.toString()
            : null;

        if (oldAssignee !== newAssignee) {
            await ActivityLog.create({
                projectId: task.projectId,
                taskId: task._id,
                performedBy: req.user._id,
                activityType: "TASK_ASSIGNED",
                description: `Task "${task.title}" assignment was updated.`,
                oldValue: oldAssignee,
                newValue: newAssignee
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully.",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        const project = await Project.findById(task.projectId);

        if (
            !project ||
            project.projectManager.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You can delete tasks only in your own projects."
            });
        }

        if (!project.isActive || !task.isActive) {
            return res.status(400).json({
                success: false,
                message: "Tasks in inactive projects cannot be deleted."
            });
        }

        await TaskComment.deleteMany({ taskId: task._id });
        await ActivityLog.deleteMany({ taskId: task._id });

        await task.deleteOne();

        res.status(200).json({
            success: true,
            message: "Task and its comments deleted successfully."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
};
