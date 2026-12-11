const express = require("express");

const userValidation = require("../validations/userValidation");

const router = express.Router();

const {
  createUser,
  getUsers,
  getUserById,
} = require("../controllers/userController");

router.post("/", userValidation, createUser);
router.get("/", getUsers);
router.get("/:id", getUserById);

module.exports = router;