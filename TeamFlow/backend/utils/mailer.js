
const nodemailer = require("nodemailer");
const AppError = require("./AppError");

let transporter;

const getTransporter = () => {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
        throw new AppError("Email service is not configured", 503);
    }

    if (!transporter) {
        const port = Number(process.env.SMTP_PORT || 587);

        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD
            }
        });
    }

    return transporter;
};

const sendPasswordResetEmail = async (email, resetUrl) => {
    await getTransporter().sendMail({
        from: `"TeamFlow" <${process.env.SMTP_USER}>`,
        to: email,
        subject: "TeamFlow Password Reset",
        text: `Use this link to reset your password. It expires in 15 minutes: ${resetUrl}`,
        html: `
            <h2>Password Reset Request</h2>
            <p>You requested to reset your TeamFlow password.</p>
            <p>This link expires in 15 minutes.</p>
            <a href="${resetUrl}">Reset Password</a>
            <p>If you did not request this, ignore this email.</p>
        `
    });
};

module.exports = { sendPasswordResetEmail };
