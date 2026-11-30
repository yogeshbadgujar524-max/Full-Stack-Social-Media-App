
import Conversation from "../models/Conversation.model.js";

export const registerChatEvents = (io, socket) => {
  socket.on("join_conversation", async ({ conversationId }) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) {
        return;
      }

      socket.join(`conversation:${conversationId}`);

      console.log(
        `${socket.userId} joined conversation:${conversationId}`
      );
    } catch (error) {
      console.error("Join conversation error:", error);
    }
  });

  socket.on("leave_conversation", (payload) => {
    const conversationId =
      typeof payload === "string"
        ? payload
        : payload?.conversationId;

    if (!conversationId) return;

    socket.leave(`conversation:${conversationId}`);
  });
};
