import { apiRequest } from "./api";

export const getConversations = async () => {
  return apiRequest("/conversations");
};

export const createConversation = async (userId) => {
  return apiRequest("/conversations", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });
};

export const getMessages = async (conversationId) => {
  return apiRequest(`/messages/${conversationId}`);
};

export const sendMessage = async (conversationId, content) => {
  return apiRequest(`/messages/${conversationId}`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
};

export const editMessage = async (messageId, content) => {
  return apiRequest(`/messages/${messageId}/edit`, {
    method: "PATCH",
    body: JSON.stringify({ content }),
  });
};

export const deleteMessage = async (messageId) => {
  return apiRequest(`/messages/${messageId}`, {
    method: "DELETE",
  });
};

export const markConversationAsRead = async (conversationId) => {
  return apiRequest(`/messages/${conversationId}/read`, {
    method: "PATCH",
  });
};

export const sendMediaMessage = async (
  conversationId,
  content,
  files
) => {
  const formData = new FormData();

  if (content.trim()) {
    formData.append("content", content.trim());
  }

  files.forEach((file) => {
    formData.append("attachments", file);
  });

  return apiRequest(`/messages/${conversationId}/media`, {
    method: "POST",
    body: formData,
  });
};