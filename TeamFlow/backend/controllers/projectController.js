
const Project = require("../models/projectModel");
const Task = require("../models/taskModel");

const createProject = async (req, res) => {
    try {
        if (req.user.role !== "Project Manager") {
            return res.status(403).json({
                message: "Only Project Managers can create projects"
            });
        }

        const {
            name,
            description,
            startDate,
            deadline,
            status,
            priority
        } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Project name is required"
            });
        }

        const project = await Project.create({
            name,
            description,
            startDate,
            deadline,
            status,
            priority,
            manager: req.user.id,
            createdBy: req.user.id
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getProjects = async (req, res) => {
    try {
        let filter = {
            isArchived: false
        };

        if (req.user.role === "Project Manager") {
            filter.manager = req.user.id;
        }

        if (req.user.role === "Team Member") {
            const assignedProjects = await Task.distinct("project", {
                assignedTo: req.user.id
            });

            filter._id = {
                $in: assignedProjects
            };
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.priority) {
            filter.priority = req.query.priority;
        }

        if (req.query.search) {
            filter.$or = [
                {
                    name: {
                        $regex: req.query.search,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: req.query.search,
                        $options: "i"
                    }
                }
            ];
        }

        const projects = await Project.find(filter)
            .populate("manager", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(projects);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            isArchived: false
        })
            .populate("manager", "name email")
            .populate("createdBy", "name email");

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (
            req.user.role === "Project Manager" &&
            project.manager._id.toString() !== req.user.id
        ) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        if (req.user.role === "Team Member") {
            const assignedTask = await Task.exists({
                project: project._id,
                assignedTo: req.user.id
            });

            if (!assignedTask) {
                return res.status(403).json({
                    message: "You do not have access to this project"
                });
            }
        }

        res.status(200).json(project);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const updateProject = async (req, res) => {
    try {
        if (req.user.role !== "Project Manager") {
            return res.status(403).json({
                message: "Only Project Managers can update projects"
            });
        }

        const project = await Project.findOne({
            _id: req.params.id,
            manager: req.user.id,
            isArchived: false
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        const {
            name,
            description,
            startDate,
            deadline,
            status,
            priority
        } = req.body;

        if (name !== undefined) project.name = name;
        if (description !== undefined) project.description = description;
        if (startDate !== undefined) project.startDate = startDate;
        if (deadline !== undefined) project.deadline = deadline;
        if (status !== undefined) project.status = status;
        if (priority !== undefined) project.priority = priority;

        await project.save();

        res.status(200).json({
            message: "Project updated successfully",
            project
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const archiveProject = async (req, res) => {
    try {
        if (req.user.role !== "Project Manager") {
            return res.status(403).json({
                message: "Only Project Managers can archive projects"
            });
        }

        const project = await Project.findOne({
            _id: req.params.id,
            manager: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.isArchived) {
            return res.status(400).json({
                message: "Project is already archived"
            });
        }

        project.isArchived = true;
        project.archivedAt = new Date();
        project.archivedBy = req.user.id;

        await project.save();

        res.status(200).json({
            message: "Project archived successfully",
            project
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const restoreProject = async (req, res) => {
    try {
        if (req.user.role !== "Project Manager") {
            return res.status(403).json({
                message: "Only Project Managers can restore projects"
            });
        }

        const project = await Project.findOne({
            _id: req.params.id,
            manager: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (!project.isArchived) {
            return res.status(400).json({
                message: "Project is not archived"
            });
        }

        project.isArchived = false;
        project.archivedAt = null;
        project.archivedBy = null;

        await project.save();

        res.status(200).json({
            message: "Project restored successfully",
            project
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    archiveProject,
    restoreProject
};
