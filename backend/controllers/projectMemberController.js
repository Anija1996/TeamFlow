
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const User = require("../models/userModel");
const Task = require("../models/taskModel");
const ActivityLog = require("../models/activityLogModel");

const addProjectMember = async (req, res, next) => {
    try {
        const { userId } = req.body;
        const { projectId } = req.params;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required."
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
                message: "You can manage members only in your own projects."
            });
        }

        const user = await User.findById(userId);

        if (!user || !user.isActive) {
            return res.status(404).json({
                success: false,
                message: "Active user not found."
            });
        }

        if (user.role !== "Team Member") {
            return res.status(400).json({
                success: false,
                message: "Only Team Members can be added to a project."
            });
        }

        const existingMembership = await ProjectMember.findOne({
            projectId,
            userId
        });

        if (existingMembership && !existingMembership.removedAt) {
            return res.status(409).json({
                success: false,
                message: "This user is already a member of the project."
            });
        }

        let membership;

        if (existingMembership) {
            existingMembership.assignedAt = new Date();
            existingMembership.removedAt = null;
            membership = await existingMembership.save();
        } else {
            membership = await ProjectMember.create({
                projectId,
                userId
            });
        }

        await ActivityLog.create({
            projectId,
            performedBy: req.user._id,
            activityType: "PROJECT_MEMBER_ADDED",
            description: `${user.name} was added to project "${project.projectName}".`,
            newValue: user.name
        });

        res.status(201).json({
            success: true,
            message: "Project member added successfully.",
            data: membership
        });
    } catch (error) {
        next(error);
    }
};

const getProjectMembers = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (
            req.user.role === "Project Manager" &&
            project.projectManager.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot view members of this project."
            });
        }

        if (req.user.role === "Team Member") {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to view the project member list."
            });
        }

        if (!["Admin", "Project Manager"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const members = await ProjectMember.find({
            projectId,
            removedAt: null
        })
            .populate("userId", "name email phone role designation")
            .sort({ assignedAt: -1 });

        res.status(200).json({
            success: true,
            message: "Project members retrieved successfully.",
            data: members
        });
    } catch (error) {
        next(error);
    }
};

const removeProjectMember = async (req, res, next) => {
    try {
        const { projectId, userId } = req.params;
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
                message: "You can manage members only in your own projects."
            });
        }

        if (project.projectManager.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: "The Project Manager cannot be removed from their own project."
            });
        }

        const membership = await ProjectMember.findOne({
            projectId,
            userId,
            removedAt: null
        });

        if (!membership) {
            return res.status(404).json({
                success: false,
                message: "Project membership not found."
            });
        }

        const assignedTasks = await Task.countDocuments({
            projectId,
            assignedTo: userId
        });

        if (assignedTasks > 0) {
            return res.status(400).json({
                success: false,
                message: "Reassign or unassign this member's tasks before removing them."
            });
        }

        membership.removedAt = new Date();
        await membership.save();

        const user = await User.findById(userId);

        await ActivityLog.create({
            projectId,
            performedBy: req.user._id,
            activityType: "PROJECT_MEMBER_REMOVED",
            description: `${user ? user.name : "A team member"} was removed from project "${project.projectName}".`,
            oldValue: user ? user.name : userId
        });

        res.status(200).json({
            success: true,
            message: "Project member removed successfully."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addProjectMember,
    getProjectMembers,
    removeProjectMember
};
