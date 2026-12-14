const express = require("express");

const router = express.Router();

const {
  createActivityLog,
  getAllActivityLogs,
  getActivityLog,
} = require("../controllers/activityLogController");

router.post("/", createActivityLog);
router.get("/", getAllActivityLogs);
router.get("/:projectId", getActivityLog);

module.exports = router;
