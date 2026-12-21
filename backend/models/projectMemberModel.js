
const mongoose = require("mongoose");

const projectMemberSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        assignedAt: {
            type: Date,
            default: Date.now
        },
        removedAt: {
            type: Date,
            default: null
        },
        isActive: {
            type: Boolean,
            default: true
        },
        deactivatedByProject: {
            type: Boolean,
            default: false
        },
        deactivatedAt: {
            type: Date,
            default: null
        }
    }
);

const ProjectMember = mongoose.model(
    "ProjectMember",
    projectMemberSchema,
    "projectMembers"
);

module.exports = ProjectMember;
