
const express = require("express");

const {
    createProject,
    getAllProjects,
    searchProjects,
    getProjectById,
    updateProject
} = require("../controllers/projectController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("Project Manager"), createProject);
router.get("/", getAllProjects);
router.get("/search", searchProjects);
router.get("/:id", getProjectById);
router.put("/:id", authorizeRoles("Project Manager"), updateProject);

module.exports = router;
