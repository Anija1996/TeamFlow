
const express = require("express");

const {
    createUser,
    getAllUsers,
    getUserById,
    deactivateUser,
    activateUser,
    resetUserPassword
} = require("../controllers/userController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect);
router.use(authorizeRoles("Admin"));

router.post("/", createUser);
router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.patch("/:id/deactivate", deactivateUser);
router.patch("/:id/activate", activateUser);
router.patch("/:id/reset-password", resetUserPassword);

module.exports = router;
