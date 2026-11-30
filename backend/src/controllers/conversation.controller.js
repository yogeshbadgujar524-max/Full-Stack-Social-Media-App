import {
  createConversation,
  getMyConversations,
} from "../services/conversation.service.js";

export const createConversationController = async (req, res, next) => {
  try {
    const conversation = await createConversation(
      req.user.userId,
      req.body.userId
    );

    res.status(200).json({
      success: true,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyConversationsController = async (req, res, next) => {
  try {
    const conversations = await getMyConversations(req.user.userId);

    res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    next(error);
  }
};