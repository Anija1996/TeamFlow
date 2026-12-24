
const bcrypt = require("bcrypt");
const User = require("../models/userModel");
const {
    isValidEmail,
    isStrongPassword,
    isValidPhone,
    passwordRequirements
} = require("../utils/validators");

const createUser = async (req, res, next) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            role,
            designation
        } = req.body;

        if (!name || !email || !password || !phone || !role) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password, phone number and role are required."
            });
        }

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name cannot be empty."
            });
        }

        if (
            typeof designation !== "string" ||
            !designation.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Designation is required."
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (!isStrongPassword(password)) {
            return res.status(400).json({
                success: false,
                message: passwordRequirements
            });
        }

        if (
            typeof phone !== "string" ||
            !isValidPhone(phone.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Phone number is required and must contain exactly 10 digits."
            });
        }

        const allowedRoles = [
            "Project Manager",
            "Team Member"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "A user with this email already exists."
            });
        }

        const existingPhone = await User.findOne({
            phone: normalizedPhone
        });

        if (existingPhone) {
            return res.status(409).json({
                success: false,
                message: "A user with this phone number already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: normalizedPhone,
            role,
            designation: designation.trim()
        });

        res.status(201).json({
            success: true,
            message: "User created successfully.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                designation: user.designation
            }
        });
    } catch (error) {
        next(error);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Users retrieved successfully.",
            data: users
        });
    } catch (error) {
        next(error);
    }
};

const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "User retrieved successfully.",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

const deactivateUser = async (req, res, next) => {
    try {
        if (req.user._id.toString() === req.params.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account."
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (!user.isActive) {
            return res.status(400).json({
                success: false,
                message: "This user is already deactivated."
            });
        }

        user.isActive = false;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User deactivated successfully."
        });
    } catch (error) {
        next(error);
    }
};

const activateUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.isActive) {
            return res.status(400).json({
                success: false,
                message: "This user is already active."
            });
        }

        user.isActive = true;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User activated successfully."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    deactivateUser,
    activateUser
};
