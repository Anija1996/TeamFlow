
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/userModel");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_DB_URI);

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        const admin = await User.findOneAndUpdate(
            { email: process.env.ADMIN_EMAIL },
            {
                name: process.env.ADMIN_NAME,
                email: process.env.ADMIN_EMAIL,
                password: hashedPassword,
                role: "Admin"
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        console.log("Admin account created or updated successfully");
        console.log("Admin email:", admin.email);

    } catch (error) {
        console.log("Admin setup failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
