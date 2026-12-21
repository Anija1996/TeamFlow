
const jwt = require("jsonwebtoken");
const AppError = require("./AppError");

const createAuthToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new AppError("JWT authentication is not configured", 503);
    }

    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1d"
        }
    );
};

module.exports = createAuthToken;
