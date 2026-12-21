const express = require("express");

const {
    getProjectActivities,
    getTaskActivities
} = require("../controllers/activityLogController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/projects/:projectId", getProjectActivities);
router.get("/tasks/:taskId", getTaskActivities);

module.exports = router;