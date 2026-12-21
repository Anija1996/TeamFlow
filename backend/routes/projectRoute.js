
const express = require("express");

const {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deactivateProject,
    reactivateProject
} = require("../controllers/projectController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", authorizeRoles("Project Manager"), createProject);
router.get("/", getAllProjects);
router.get("/:id", getProjectById);
router.put("/:id", authorizeRoles("Project Manager"), updateProject);
router.patch("/:id/deactivate", authorizeRoles("Project Manager"), deactivateProject);
router.patch("/:id/reactivate", authorizeRoles("Project Manager"), reactivateProject);

module.exports = router;
