import User from "../models/User.model.js";
import Conversation from "../models/Conversation.model.js";

export const registerPresenceEvents = (io, socket) => {
  // Update user online status
  const updateOnlineStatus = async () => {
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: true,
    });

    io.emit("user_online", {
      userId: socket.userId,
      isOnline: true,
    });
  };

  updateOnlineStatus();


  // Typing Indicator
socket.on("typing", ({ conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit("typing", {
        conversationId,
        userId: socket.userId,
    });
});

// Stop-Typing Indicator
socket.on("stop_typing", ({ conversationId }) => {
    socket.to(`conversation:${conversationId}`).emit("stop_typing", {
        conversationId,
        userId: socket.userId,
    });
});

  // Update user offline status
  socket.on("disconnect", async () => {
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: false,
      lastSeen: new Date(),
    });

    io.emit("user_offline", {
      userId: socket.userId,
      isOnline: false,
      lastSeen: new Date(),
    });
  });
};