import { apiRequest } from "@/services/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://full-stack-social-media-app-1-5yrm.onrender.com/api";

// Convert backend-relative media paths into complete URLs.
export const getHighlightImageUrl = (mediaUrl) => {
  if (!mediaUrl) return "";

  return new URL(mediaUrl, API_BASE_URL).toString();
};

// Get Highlights belonging to a profile.
export const getUserHighlights = async (username) => {
  return apiRequest(
    `/highlights/${encodeURIComponent(username)}`
  );
};

// Create a Highlight with multiple images.
export const createHighlight = async (imageFiles) => {
  const formData = new FormData();

  imageFiles.forEach((file) => {
    formData.append("images", file);
  });

  return apiRequest("/highlights", {
    method: "POST",
    body: formData,
  });
};

// Delete a Highlight.
export const deleteHighlight = async (highlightId) => {
  return apiRequest(`/highlights/${highlightId}`, {
    method: "DELETE",
  });
};