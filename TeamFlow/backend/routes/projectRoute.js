
const express = require("express");
const router = express.Router();

const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    archiveProject,
    restoreProject
} = require("../controllers/projectController");

const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.post("/", createProject);
router.get("/", getProjects);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.patch("/:id/archive", archiveProject);
router.patch("/:id/restore", restoreProject);

module.exports = router;
