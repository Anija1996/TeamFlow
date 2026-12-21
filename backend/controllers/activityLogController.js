
const ActivityLog = require("../models/activityLogModel");
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const Task = require("../models/taskModel");

const getProjectActivities = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const project = await Project.findById(projectId);

        const filter = { projectId };

        if (req.user.role === "Project Manager") {
            if (project) {
                if (project.projectManager.toString() !== req.user._id.toString()) {
                    return res.status(403).json({
                        success: false,
                        message: "Access denied."
                    });
                }
            } else {
                const deletionRecord = await ActivityLog.findOne({
                    projectId,
                    activityType: "PROJECT_DELETED",
                    performedBy: req.user._id
                });

                if (!deletionRecord) {
                    return res.status(404).json({
                        success: false,
                        message: "Project not found."
                    });
                }
            }
        } else if (req.user.role === "Team Member") {
            if (!project) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found."
                });
            }

            const membership = await ProjectMember.findOne({
                projectId,
                userId: req.user._id,
                removedAt: null
            });

            if (!membership) {
                return res.status(403).json({
                    success: false,
                    message: "You are no longer a member of this project."
                });
            }

            const assignedTasks = await Task.find({
                projectId,
                assignedTo: req.user._id
            }).distinct("_id");

            if (assignedTasks.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied."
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
            message: "Activity history retrieved successfully.",
            data: activities
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProjectActivities
};
