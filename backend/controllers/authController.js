
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/mailer");

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "1d"
    });
};

// Login user
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        res.status(200).json({
            success: true,
            message: "Login successful.",
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                designation: user.designation,
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        next(error);
    }
};

// Get logged-in user
const getMe = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            message: "User details retrieved successfully.",
            data: req.user
        });
    } catch (error) {
        next(error);
    }
};

// Update profile
const updateProfile = async (req, res, next) => {
    try {
        const { name, phone, designation } = req.body;

        if (name !== undefined && !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name cannot be empty."
            });
        }

        if (phone !== undefined && phone.trim()) {
            if (!/^[0-9]{10}$/.test(phone.trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid 10-digit phone number."
                });
            }
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (name !== undefined) {
            user.name = name.trim();
        }

        if (phone !== undefined) {
            user.phone = phone.trim();
        }

        if (designation !== undefined) {
            user.designation = designation;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                designation: user.designation
            }
        });
    } catch (error) {
        next(error);
    }
};

// Change password
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide current password and new password."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });
    } catch (error) {
        next(error);
    }
};

// Forgot password
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please provide your email address."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim(),
            isActive: true
        });

        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an active account exists, a reset link will be sent."
            });
        }

        const resetToken = jwt.sign(
            { id: user._id, purpose: "password-reset" },
            process.env.JWT_RESET_SECRET,
            { expiresIn: "15m" }
        );

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        await sendEmail({
            email: user.email,
            subject: "TeamFlow Password Reset",
            message: `
                <h2>Password Reset</h2>
                <p>You requested to reset your TeamFlow password.</p>
                <p>
                    <a href="${resetUrl}">Reset Password</a>
                </p>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            `
        });

        res.status(200).json({
            success: true,
            message: "If an active account exists, a reset link will be sent."
        });
    } catch (error) {
        next(error);
    }
};

// Reset password
const resetPassword = async (req, res, next) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_RESET_SECRET);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: "Password reset link is invalid or expired."
            });
        }

        if (decoded.purpose !== "password-reset") {
            return res.status(400).json({
                success: false,
                message: "Invalid password reset token."
            });
        }

        const user = await User.findById(decoded.id);

        if (!user || !user.isActive) {
            return res.status(400).json({
                success: false,
                message: "User account not found or inactive."
            });
        }

        user.password = await bcrypt.hash(password, 10);
        await user.save();

        res.status(200).json({
            success: true,
            message: "Password reset successful."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    loginUser,
    getMe,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
};
