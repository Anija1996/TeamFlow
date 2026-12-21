const express = require("express");

const {
    addProjectMember,
    getProjectMembers,
    removeProjectMember
} = require("../controllers/projectMemberController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);

router.post(
    "/:projectId/members",
    authorizeRoles("Project Manager"),
    addProjectMember
);

router.get(
    "/:projectId/members",
    getProjectMembers
);

router.delete(
    "/:projectId/members/:userId",
    authorizeRoles("Project Manager"),
    removeProjectMember
);

module.exports = router;