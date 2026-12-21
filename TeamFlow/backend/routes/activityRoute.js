
const express = require("express");
const router = express.Router();

const activityController = require("../controllers/activityController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.get("/:taskId", activityController.getTaskActivities);

module.exports = router;
