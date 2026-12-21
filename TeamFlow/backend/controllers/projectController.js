
const Project = require("../models/projectModel");
const User = require("../models/userModel");

const createProject = async (req, res) => {
    try {
        const {
            name,
            description,
            startDate,
            deadline,
            status,
            priority,
            manager
        } = req.body;

        if (!name || !manager) {
            return res.status(400).json({
                message: "Project name and manager are required"
            });
        }

        if (req.user.role === "Team Member") {
            return res.status(403).json({ message: "Access denied" });
        }

        const managerUser = await User.findById(manager);

        if (!managerUser || managerUser.role !== "Project Manager") {
            return res.status(400).json({
                message: "Invalid Project Manager"
            });
        }

        if (
            req.user.role === "Project Manager" &&
            manager !== req.user.id
        ) {
            return res.status(403).json({
                message: "You can only create projects for yourself"
            });
        }

        const project = await Project.create({
            name,
            description,
            startDate,
            deadline,
            status,
            priority,
            manager,
            createdBy: req.user.id
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getProjects = async (req, res) => {
    try {
        let filter = {};

        if (req.user.role === "Project Manager") {
            filter.manager = req.user.id;
        }

        if (req.user.role === "Team Member") {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        if (req.query.status) {
            filter.status = req.query.status;
        }

        if (req.query.priority) {
            filter.priority = req.query.priority;
        }

        if (req.query.search) {
            filter.$or = [
                { name: { $regex: req.query.search, $options: "i" } },
                { description: { $regex: req.query.search, $options: "i" } }
            ];
        }

        const projects = await Project.find(filter)
            .populate("manager", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("manager", "name email")
            .populate("createdBy", "name email");

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (
            req.user.role === "Team Member" ||
            (req.user.role === "Project Manager" &&
                project.manager._id.toString() !== req.user.id)
        ) {
            return res.status(403).json({ message: "Access denied" });
        }

        res.status(200).json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (
            req.user.role === "Team Member" ||
            (req.user.role === "Project Manager" &&
                project.manager.toString() !== req.user.id)
        ) {
            return res.status(403).json({ message: "Access denied" });
        }

        const {
            name,
            description,
            startDate,
            deadline,
            status,
            priority,
            manager
        } = req.body;

        if (manager) {
            const managerUser = await User.findById(manager);

            if (!managerUser || managerUser.role !== "Project Manager") {
                return res.status(400).json({
                    message: "Invalid Project Manager"
                });
            }
        }

        if (name !== undefined) project.name = name;
        if (description !== undefined) project.description = description;
        if (startDate !== undefined) project.startDate = startDate;
        if (deadline !== undefined) project.deadline = deadline;
        if (status !== undefined) project.status = status;
        if (priority !== undefined) project.priority = priority;

        if (manager && req.user.role === "Admin") {
            project.manager = manager;
        }

        await project.save();

        res.status(200).json({
            message: "Project updated successfully",
            project
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteProject = async (req, res) => {
    try {
        if (req.user.role !== "Admin") {
            return res.status(403).json({ message: "Access denied" });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        await Project.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Project deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};
