
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ""
    },
    startDate: {
        type: Date
    },
    deadline: {
        type: Date
    },
    status: {
        type: String,
        enum: ["Planning", "In Progress", "Completed", "On Hold"],
        default: "Planning"
    },
    priority: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    },
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
