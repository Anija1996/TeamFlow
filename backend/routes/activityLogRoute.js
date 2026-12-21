const express = require("express");

const {
    getProjectActivities
} = require("../controllers/activityLogController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/projects/:projectId", getProjectActivities);

module.exports = router;