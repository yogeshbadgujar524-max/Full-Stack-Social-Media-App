import Notification from "../models/Notification.model.js";
import { getIO } from "../sockets/index.js";

// Create Notification

export const createNotification = async ({
  recipient,
  sender,
  type,
  post = null,
  comment = null,
  conversation = null,
  message = null,
}) => {
  try {
    console.log("NOTIFICATION FUNCTION CALLED");
    console.log({ recipient, sender, type });

    if (!recipient || !sender) {
      throw new Error("Recipient or sender is missing");
    }

    if (recipient.toString() === sender.toString()) {
      console.log("Self-notification skipped");
      return null;
    }

    const notification = await Notification.create({
      recipient,
      sender,
      type,
      post,
      comment,
      conversation,
      message,
    });

    console.log("NOTIFICATION SAVED:", notification._id);

    const populatedNotification = await notification.populate(
      "sender",
      "name username avatar"
    );

    getIO()
      .to(`user:${recipient.toString()}`)
      .emit("new_notification", populatedNotification);

    console.log("REAL-TIME NOTIFICATION EMITTED");

    return populatedNotification;
  } catch (error) {
    console.error("NOTIFICATION ERROR:", error);
    throw error;
  }
};



// Get Notification
export const getNotifications = async (userId, page = 1) => {
  const limit = 20;
  const skip = (page - 1) * limit;

  const notifications = await Notification.find({
    recipient: userId,
  })
    .populate("sender", "name username avatar")
    .populate("post", "content images")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return notifications;
};

export const getUnreadCount = async (userId) => {
  return Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });
};

export const markNotificationAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipient: userId,
    },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }

  return notification;
};

export const markAllNotificationsAsRead = async (userId) => {
  await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );

  return true;
};