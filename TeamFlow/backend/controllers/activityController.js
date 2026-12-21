const Activity = require("../models/activityModel");
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");

const getTaskActivities = async (req, res) => {
    try {
        const task = await Task.findById(req.params.taskId);

        if (!task) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        let hasAccess = false;

        if (req.user.role === "Admin") {
            hasAccess = true;
        }

        else if (req.user.role === "Team Member") {
            hasAccess =
                task.assignedTo.toString() === req.user.id;
        }

        else if (req.user.role === "Project Manager") {
            const project = await Project.findById(task.project);

            hasAccess = project &&
                project.manager.toString() === req.user.id;
        }

        if (!hasAccess) {
            return res.status(403).json({
                message: "You do not have permission to view this activity."
            });
        }

        const activities = await Activity.find({
            task: task._id
        })
            .populate("user", "name email profileImage")
            .sort({ createdAt: -1 });

        return res.status(200).json(activities);

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getTaskActivities
};