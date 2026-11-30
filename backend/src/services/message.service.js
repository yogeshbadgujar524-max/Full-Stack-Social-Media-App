import mongoose from "mongoose";
import Message from "../models/Message.model.js";
import Conversation from "../models/Conversation.model.js";
import { getIO } from "../sockets/index.js";

import {
    uploadMediaToGridFS,
    deleteMediaFromGridFS,
} from "./media.service.js";

const verifyConversationAccess = async (conversationId, userId) => {
    if (!mongoose.isValidObjectId(conversationId)) {
        throw Object.assign(new Error("Invalid conversation ID"), {
            statusCode: 400,
        });
    }

    const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: userId,
    });

    if (!conversation) {
        throw Object.assign(
            new Error("Conversation not found or access denied"),
            { statusCode: 404 }
        );
    }

    return conversation;
};

// Send message
export const sendMessage = async (conversationId, userId, content) => {

    const conversation = await verifyConversationAccess(
        conversationId,
        userId
    );

    const message = await Message.create({
        conversation: conversation._id,
        sender: userId,
        content,
        readBy: [userId],
    });

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = message.createdAt;

    await conversation.save();

    const populatedMessage = await message.populate(
        "sender",
        "name username avatar"
    );

    getIO()
        .to(`conversation:${conversationId}`)
        .emit("new_message", populatedMessage);

    return populatedMessage;

};



// Determine attachment type from MIME type
const getAttachmentType = (mimeType) => {
    if (mimeType.startsWith("image/")) {
        return "image";
    }

    if (mimeType.startsWith("video/")) {
        return "video";
    }

    return "file";
};

// Send a message with attachments
export const sendMediaMessage = async (
    conversationId,
    userId,
    content = "",
    files = []
) => {
    const conversation = await verifyConversationAccess(
        conversationId,
        userId
    );

    if (!files.length) {
        throw Object.assign(
            new Error("Please select at least one attachment."),
            { statusCode: 400 }
        );
    }

    const uploadedFiles = [];

    try {
        // 1. Upload every attachment to GridFS.
        for (const file of files) {
            const uploaded = await uploadMediaToGridFS(file);

            uploadedFiles.push({
                fileId: uploaded.fileId,
                filename: uploaded.filename,
                contentType: uploaded.contentType,
                size: uploaded.size,
                type: getAttachmentType(uploaded.contentType),
            });
        }

        // 2. Create the message with attachment references.
        const message = await Message.create({
            conversation: conversation._id,
            sender: userId,
            content: content.trim(),
            messageType: "media",
            attachments: uploadedFiles,
            readBy: [userId],
        });

        // 3. Update the conversation's latest message.
        conversation.lastMessage = message._id;
        conversation.lastMessageAt = message.createdAt;

        await conversation.save();

        // 4. Populate sender details for the frontend.
        const populatedMessage = await message.populate(
            "sender",
            "name username avatar"
        );

        // 5. Notify participants through Socket.io.
        getIO()
            .to(`conversation:${conversationId}`)
            .emit("new_message", populatedMessage);

        return populatedMessage;
    } catch (error) {
        // Remove uploaded files if message creation fails.
        await Promise.all(
            uploadedFiles.map((file) =>
                deleteMediaFromGridFS(file.fileId)
            )
        );

        throw error;
    }
};


// Get conversation messages
export const getMessages = async (
    conversationId,
    userId,
    page = 1,
    limit = 20
) => {
    await verifyConversationAccess(conversationId, userId);

    const skip = (page - 1) * limit;

    const [messages, totalMessages] = await Promise.all([
        Message.find({ conversation: conversationId })
            .populate("sender", "name username avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Message.countDocuments({ conversation: conversationId }),
    ]);

    return {
        messages: messages.reverse(),
        pagination: {
            totalMessages,
            currentPage: page,
            totalPages: Math.ceil(totalMessages / limit),
            hasMore: page * limit < totalMessages,
        },
    };
};

// Update own message
export const updateMessage = async (messageId, userId, content) => {
    if (!mongoose.isValidObjectId(messageId)) {
        throw Object.assign(new Error("Invalid message ID"), {
            statusCode: 400,
        });
    }

    const message = await Message.findOneAndUpdate(
        {
            _id: messageId,
            sender: userId,
        },
        {
            $set: {
                content,
                editedAt: new Date(),
            },
        },
        {
            new: true,
            runValidators: true,
        }
    ).populate("sender", "name username avatar");

    if (!message) {
        throw Object.assign(
            new Error("Message not found or access denied"),
            { statusCode: 404 }
        );
    }

    return message;
};

// Delete own message
export const deleteMessage = async (messageId, userId) => {
    if (!mongoose.isValidObjectId(messageId)) {
        throw Object.assign(new Error("Invalid message ID"), {
            statusCode: 400,
        });
    }

    const message = await Message.findOneAndDelete({
        _id: messageId,
        sender: userId,
    });

    if (!message) {
        throw Object.assign(
            new Error("Message not found or access denied"),
            { statusCode: 404 }
        );
    }

    return message;
};

// Mark messages as read

export const markMessagesAsRead = async (conversationId, userId) => {
    const conversation = await verifyConversationAccess(
        conversationId,
        userId
    );

    // 1. Find incoming messages that this user has not read.
    const unreadMessages = await Message.find({
        conversation: conversationId,
        sender: { $ne: userId },
        readBy: { $ne: userId },
    })
        .select("_id sender createdAt")
        .sort({ createdAt: 1 })
        .lean();

    // Nothing new to mark as read.
    if (unreadMessages.length === 0) {
        return {
            modifiedCount: 0,
        };
    }

    // 2. Mark all those messages as read.
    const result = await Message.updateMany(
        {
            _id: { $in: unreadMessages.map((message) => message._id) },
        },
        {
            $addToSet: {
                readBy: userId,
            },
        }
    );

    // 3. Prepare the IDs for the real-time event.
    const messageIds = unreadMessages.map((message) =>
        String(message._id)
    );

    const readerId = String(userId);

    // 4. Notify each original sender through their personal socket room.
    const senderIds = [
        ...new Set(
            unreadMessages.map((message) => String(message.sender))
        ),
    ];

    for (const senderId of senderIds) {
        getIO()
            .to(`user:${senderId}`)
            .emit("messages_read", {
                conversationId: String(conversation._id),
                readerId,
                messageIds,
                lastReadMessageId: messageIds[messageIds.length - 1],
                readAt: new Date(),
            });
    }

    return {
        modifiedCount: result.modifiedCount,
    };
};
