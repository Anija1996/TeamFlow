
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const Task = require("../models/taskModel");
const ActivityLog = require("../models/activityLogModel");
const User = require("../models/userModel");

const createProject = async (req, res, next) => {
    try {
        const {
            projectName,
            description,
            startDate,
            originalDeadline,
            currentDeadline
        } = req.body;

        if (!projectName || !startDate || !originalDeadline || !currentDeadline) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required project details."
            });
        }

        const start = new Date(startDate);
        const originalEnd = new Date(originalDeadline);
        const currentEnd = new Date(currentDeadline);

        if (
            isNaN(start.getTime()) ||
            isNaN(originalEnd.getTime()) ||
            isNaN(currentEnd.getTime()) ||
            originalEnd < start ||
            currentEnd < start
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid project dates."
            });
        }

        const project = await Project.create({
            projectName,
            description,
            projectManager: req.user._id,
            startDate: start,
            originalDeadline: originalEnd,
            currentDeadline: currentEnd
        });

        await ProjectMember.create({
            projectId: project._id,
            userId: req.user._id
        });

        await ActivityLog.create({
            projectId: project._id,
            performedBy: req.user._id,
            activityType: "Project Created",
            description: `Project "${project.projectName}" was created.`
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully.",
            data: project
        });
    } catch (error) {
        next(error);
    }
};

const getAllProjects = async (req, res, next) => {
    try {
        let filter = {
            isActive: true
        };

        if (req.user.role === "Project Manager") {
            filter.projectManager = req.user._id;

        } else if (req.user.role === "Team Member") {
            const assignedTasks = await Task.find({
                assignedTo: req.user._id,
                isActive: true
            }).select("projectId");

            const projectIds = [
                ...new Set(
                    assignedTasks.map(task => task.projectId.toString())
                )
            ];

            filter._id = { $in: projectIds };

        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const projects = await Project.find(filter)
            .populate("projectManager", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Projects retrieved successfully.",
            count: projects.length,
            data: projects
        });
    } catch (error) {
        next(error);
    }
};

const searchProjects = async (req, res, next) => {
    try {
        const { search } = req.query;

        const filter = {};

        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            const managers = await User.find({
                name: searchRegex,
                role: "Project Manager"
            }).select("_id");

            filter.$or = [
                { projectName: searchRegex },
                { description: searchRegex },
                {
                    projectManager: {
                        $in: managers.map(manager => manager._id)
                    }
                }
            ];
        }

        if (req.user.role === "Project Manager") {
            filter.projectManager = req.user._id;

        } else if (req.user.role === "Team Member") {
            const memberships = await ProjectMember.find({
                userId: req.user._id
            }).select("projectId");

            filter._id = {
                $in: memberships.map(member => member.projectId)
            };

        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const projects = await Project.find(filter)
            .populate("projectManager", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Projects retrieved successfully.",
            count: projects.length,
            data: projects
        });

    } catch (error) {
        next(error);
    }
};

const getProjectById = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("projectManager", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (req.user.role === "Project Manager") {
            if (project.projectManager._id.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this project."
                });
            }

        } else if (req.user.role === "Team Member") {
            if (!project.isActive) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found."
                });
            }

            const assignedTask = await Task.findOne({
                projectId: project._id,
                assignedTo: req.user._id,
                isActive: true
            });

            if (!assignedTask) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this project."
                });
            }

        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        res.status(200).json({
            success: true,
            message: "Project retrieved successfully.",
            data: project
        });
    } catch (error) {
        next(error);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.projectManager.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this project."
            });
        }

        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Inactive projects cannot be updated."
            });
        }

        const allowedFields = [
            "projectName",
            "description",
            "startDate",
            "originalDeadline",
            "currentDeadline",
            "status"
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const startDate = new Date(
            updates.startDate || project.startDate
        );

        const originalDeadline = new Date(
            updates.originalDeadline || project.originalDeadline
        );

        const currentDeadline = new Date(
            updates.currentDeadline || project.currentDeadline
        );

        if (
            isNaN(startDate.getTime()) ||
            isNaN(originalDeadline.getTime()) ||
            isNaN(currentDeadline.getTime()) ||
            originalDeadline < startDate ||
            currentDeadline < startDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid project dates."
            });
        }

        const oldStatus = project.status;

        Object.assign(project, updates);

        if (updates.status === "Completed" && oldStatus !== "Completed") {
            project.completedAt = new Date();
        } else if (updates.status && updates.status !== "Completed") {
            project.completedAt = null;
        }

        await project.save();

        if (updates.status && updates.status !== oldStatus) {
            await ActivityLog.create({
                projectId: project._id,
                performedBy: req.user._id,
                activityType: "Project Status Updated",
                description: `Project status changed from ${oldStatus} to ${project.status}.`,
                oldValue: oldStatus,
                newValue: project.status
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully.",
            data: project
        });
    } catch (error) {
        next(error);
    }
};

const deactivateProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.projectManager.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to deactivate this project."
            });
        }

        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Project is already inactive."
            });
        }

        const deactivatedAt = new Date();

        project.isActive = false;
        project.deactivatedAt = deactivatedAt;
        await project.save();

        await Task.updateMany(
            {
                projectId: project._id,
                isActive: true
            },
            {
                $set: {
                    isActive: false,
                    deactivatedByProject: true,
                    deactivatedAt
                }
            }
        );

        await ProjectMember.updateMany(
            {
                projectId: project._id,
                isActive: true
            },
            {
                $set: {
                    isActive: false,
                    deactivatedByProject: true
                }
            }
        );

        await ActivityLog.create({
            projectId: project._id,
            performedBy: req.user._id,
            activityType: "Project Deactivated",
            description: `Project "${project.projectName}" was deactivated along with its active tasks and memberships.`
        });

        res.status(200).json({
            success: true,
            message: "Project and its active tasks and memberships deactivated successfully."
        });
    } catch (error) {
        next(error);
    }
};

const reactivateProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.projectManager.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to reactivate this project."
            });
        }

        if (project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Project is already active."
            });
        }

        project.isActive = true;
        project.deactivatedAt = null;
        await project.save();

        await Task.updateMany(
            {
                projectId: project._id,
                deactivatedByProject: true
            },
            {
                $set: {
                    isActive: true,
                    deactivatedByProject: false,
                    deactivatedAt: null
                }
            }
        );

        await ProjectMember.updateMany(
            {
                projectId: project._id,
                deactivatedByProject: true
            },
            {
                $set: {
                    isActive: true,
                    deactivatedByProject: false
                }
            }
        );

        await ActivityLog.create({
            projectId: project._id,
            performedBy: req.user._id,
            activityType: "Project Reactivated",
            description: `Project "${project.projectName}" and its previously active tasks and memberships were reactivated.`
        });

        res.status(200).json({
            success: true,
            message: "Project and its previously active tasks and memberships reactivated successfully."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProject,
    getAllProjects,
    searchProjects,
    getProjectById,
    updateProject,
    deactivateProject,
    reactivateProject
};
