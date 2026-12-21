
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const authMiddleware = async (req, res, next) => {
    const token = req.headers.authorization;

    if (!token || !token.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. No token provided."
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            token.split(" ")[1],
            process.env.JWT_SECRET
        );
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    const user = await User.findById(decoded.id).select("_id role isActive");

    if (!user || !user.isActive) {
        return res.status(401).json({
            message: "Your account is inactive or no longer exists"
        });
    }

    req.user = {
        id: user._id.toString(),
        role: user.role
    };

    next();
};

module.exports = authMiddleware;
