
const express = require("express");
const cors = require("cors");

const authRoute = require("./routes/authRoute");
const userRoute = require("./routes/userRoute");
const projectRoute = require("./routes/projectRoute");
const taskRoute = require("./routes/taskRoute");
const commentRoute = require("./routes/commentRoute");
const activityRoute = require("./routes/activityRoute");
const dashboardRoute = require("./routes/dashboardRoute");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/projects", projectRoute);
app.use("/api/tasks", taskRoute);
app.use("/api/comments", commentRoute);
app.use("/api/activities", activityRoute);
app.use("/api/dashboard", dashboardRoute);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
