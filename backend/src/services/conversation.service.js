
import mongoose from "mongoose";
import Conversation from "../models/Conversation.model.js";
import Message from "../models/Message.model.js";
import User from "../models/User.model.js";

export const createConversation = async (currentUserId, targetUserId) => {
  if (!mongoose.isValidObjectId(targetUserId)) {
    throw Object.assign(new Error("Invalid user ID"), {
      statusCode: 400,
    });
  }

  if (String(currentUserId) === String(targetUserId)) {
    throw Object.assign(new Error("You cannot message yourself"), {
      statusCode: 400,
    });
  }

  const targetUser = await User.exists({ _id: targetUserId });

  if (!targetUser) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [currentUserId, targetUserId] },
    $expr: { $eq: [{ $size: "$participants" }, 2] },
  }).populate("participants", "name username avatar");

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [currentUserId, targetUserId],
    });

    await conversation.populate("participants", "name username avatar");
  }

  return conversation;
};

export const getMyConversations = async (userId) => {
  const currentUserObjectId = new mongoose.Types.ObjectId(
    String(userId)
  );

  // 1. Get all conversations belonging to the logged-in user.
  const conversations = await Conversation.find({
    participants: currentUserObjectId,
  })
    .populate("participants", "name username avatar isOnline lastSeen")
    .populate({
      path: "lastMessage",
      select: "content sender createdAt readBy",
    })
    .sort({ lastMessageAt: -1 });

  if (conversations.length === 0) {
    return [];
  }

  // 2. Get conversation IDs.
  const conversationIds = conversations.map(
    (conversation) => conversation._id
  );

  // 3. Count unread incoming messages for this user.
  const unreadResults = await Message.aggregate([
    {
      $match: {
        conversation: { $in: conversationIds },
        sender: { $ne: currentUserObjectId },
        readBy: { $ne: currentUserObjectId },
      },
    },
    {
      $group: {
        _id: "$conversation",
        unreadCount: { $sum: 1 },
      },
    },
  ]);

  // 4. Create a lookup map for unread counts.
  const unreadMap = new Map(
    unreadResults.map((item) => [
      String(item._id),
      item.unreadCount,
    ])
  );

  // 5. Return conversations with their individual unread counts.
  return conversations.map((conversation) => ({
    ...conversation.toObject(),
    unreadCount: unreadMap.get(String(conversation._id)) || 0,
  }));
};
