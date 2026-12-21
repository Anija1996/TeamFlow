
const express = require("express");
const router = express.Router();

const commentController = require("../controllers/commentController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.post("/:taskId", commentController.addComment);
router.get("/:taskId", commentController.getComments);

module.exports = router;
