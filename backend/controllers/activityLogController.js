
const activityLogModel = require("../models/activityLogModel");

const createActivityLog = async (req, res, next) => {
  try {
    const {
      projectId,
      taskId,
      performedBy,
      activityType,
      description,
      oldValue,
      newValue,
    } = req.body;

    if (!projectId || !performedBy || !activityType || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const activityLog = await activityLogModel.create({
      projectId,
      taskId,
      performedBy,
      activityType,
      description,
      oldValue,
      newValue,
    });

    res.status(201).json({
      success: true,
      data: activityLog,
      message: "Activity log created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllActivityLogs = async (req, res, next) => {
  try {
    const activityLogs = await activityLogModel
      .find()
      .populate("performedBy", "-password")
      .populate("projectId")
      .populate("taskId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: activityLogs,
      count: activityLogs.length,
    });
  } catch (error) {
    next(error);
  }
};

const getActivityLog = async (req, res, next) => {
  try {
    const activityLogs = await activityLogModel
      .find({ projectId: req.params.projectId })
      .populate("performedBy", "-password")
      .populate("projectId")
      .populate("taskId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: activityLogs,
      count: activityLogs.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createActivityLog,
  getAllActivityLogs,
  getActivityLog,
};
