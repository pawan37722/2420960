const Notification = require("../models/notificationModel");

exports.getNotifications = async (req, res) => {
  try {
    const notifications =
      await Notification.getAllNotifications();

    res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.createNotification = async (req, res) => {
  try {
    const { studentId, type, message } = req.body;

    const notification =
      await Notification.createNotification(
        studentId,
        type,
        message
      );

    res.status(201).json({
      success: true,
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    await Notification.markAsRead(id);

    res.json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};