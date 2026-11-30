import {
  sendMessage,
  sendMediaMessage,
  getMessages,
  updateMessage,
  deleteMessage,
  markMessagesAsRead,
} from "../services/message.service.js";

// Send message
export const sendMessageController = async (req, res, next) => {
  try {
    const message = await sendMessage(
      req.params.conversationId,
      req.user.userId,
      req.body.content
    );

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message,
    });
  } catch (error) {
    next(error);
  }
};


// Send message with attachments
export const sendMediaMessageController = async (req, res, next) => {
  try {
    const content = req.body.content || "";
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one attachment.",
      });
    }

    if (content.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 5000 characters.",
      });
    }

    const message = await sendMediaMessage(
      req.params.conversationId,
      req.user.userId,
      content,
      files
    );

    res.status(201).json({
      success: true,
      message: "Media message sent successfully",
      data: message,
    });
  } catch (error) {
    next(error);
  }
};


// Get messages
export const getMessagesController = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const result = await getMessages(
      req.params.conversationId,
      req.user.userId,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Update message
export const updateMessageController = async (req, res, next) => {
  try {
    const message = await updateMessage(
      req.params.messageId,
      req.user.userId,
      req.body.content
    );

    res.status(200).json({
      success: true,
      message: "Message updated successfully",
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

// Delete message
export const deleteMessageController = async (req, res, next) => {
  try {
    await deleteMessage(req.params.messageId, req.user.userId);

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Mark as read
export const markMessagesAsReadController = async (req, res, next) => {
  try {
    const result = await markMessagesAsRead(
      req.params.conversationId,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Messages marked as read",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};