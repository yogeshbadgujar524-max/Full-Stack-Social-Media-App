import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notification.service.js";

export const getNotificationsController = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const notifications = await getNotifications(req.user.userId, page);
    const unreadCount = await getUnreadCount(req.user.userId);

    res.status(200).json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

export const getUnreadCountController = async (req, res, next) => {
  try {
    const unreadCount = await getUnreadCount(req.user.userId);

    res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationAsReadController = async (req, res, next) => {
  try {
    const notification = await markNotificationAsRead(
      req.params.notificationId,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsAsReadController = async (req, res, next) => {
  try {
    await markAllNotificationsAsRead(req.user.userId);

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    next(error);
  }
};