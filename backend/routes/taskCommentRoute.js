const express = require("express");

const {
    addComment,
    getTaskComments
} = require("../controllers/taskCommentController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/:taskId/comments", addComment);
router.get("/:taskId/comments", getTaskComments);

module.exports = router;