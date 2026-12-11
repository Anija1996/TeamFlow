const express = require("express");
const User = require("./models/User");
const Projects = require("./models/Projects");
const ProjectMembers = require("./models/ProjectMembers");
const Tasks = require("./models/Tasks");
const TaskComments = require("./models/TaskComments");
const ActivityLog = require("./models/ActivityLog");
const Notifications = require("./models/Notifications");
console.log("All models loaded successfully");
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: `${process.env.APP_NAME || "TeamFlow API"} is running`,
  });
});

module.exports = app;