const taskModel = require("../models/taskModel");

const createTask = async (req, res, next) => {
  try {
    const task = await taskModel.create(req.body);

    res.status(201).json({
      success: true,
      data: task,
      message: "Task created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const tasks = await taskModel
      .find({ isActive: true })
      .populate("assignedTo", "-password")
      .populate("createdBy", "-password")
      .populate("projectId");

    res.status(200).json({
      success: true,
      data: tasks,
      count: tasks.length,
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await taskModel
      .findOne({ _id: req.params.id, isActive: true })
      .populate("assignedTo", "-password")
      .populate("createdBy", "-password")
      .populate("projectId");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      assignedTo,
      priority,
      status,
      originalDeadline,
      currentDeadline,
    } = req.body;

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (originalDeadline !== undefined) updates.originalDeadline = originalDeadline;
    if (currentDeadline !== undefined) updates.currentDeadline = currentDeadline;

    if (status === "Completed") {
      updates.completedAt = new Date();
    } else if (status !== undefined) {
      updates.completedAt = null;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one task field must be provided",
      });
    }

    const task = await taskModel.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      updates,
      { new: true, runValidators: true },
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
      message: "Task updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await taskModel.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      { isActive: false },
      { new: true },
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
