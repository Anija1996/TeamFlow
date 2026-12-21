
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

        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Members cannot be added to an inactive project."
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

        if (existingMembership && existingMembership.isActive) {
            return res.status(409).json({
                success: false,
                message: "This user is already a member of the project."
            });
        }

        let membership;

        if (existingMembership) {
            existingMembership.isActive = true;
            existingMembership.assignedAt = new Date();
            existingMembership.removedAt = null;
            existingMembership.deactivatedByProject = false;
            existingMembership.deactivatedAt = null;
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
            activityType: "MEMBER_ADDED",
            description: `${user.name} was added to project "${project.projectName}".`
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
            isActive: true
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

        if (!project.isActive) {
            return res.status(400).json({
                success: false,
                message: "Members cannot be removed from an inactive project."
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
            isActive: true
        });

        if (!membership) {
            return res.status(404).json({
                success: false,
                message: "Active project membership not found."
            });
        }

        const assignedTasks = await Task.countDocuments({
            projectId,
            assignedTo: userId,
            isActive: true
        });

        if (assignedTasks > 0) {
            return res.status(400).json({
                success: false,
                message: "Reassign or unassign this member's tasks before removing them."
            });
        }

        membership.isActive = false;
        membership.removedAt = new Date();
        membership.deactivatedByProject = false;
        membership.deactivatedAt = null;

        await membership.save();

        const user = await User.findById(userId);

        await ActivityLog.create({
            projectId,
            performedBy: req.user._id,
            activityType: "MEMBER_REMOVED",
            description: `${user ? user.name : "A team member"} was removed from project "${project.projectName}".`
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
