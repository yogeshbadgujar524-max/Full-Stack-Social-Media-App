
import { apiRequest } from "@/services/api";

// Upload multiple images/videos as one Story
export const createStory = async (files) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("media", file);
  });

  return apiRequest("/stories", {
    method: "POST",
    body: formData,
  });
};

// Get all active Stories for a user's profile
export const getUserStories = async (username) => {
  return apiRequest(`/stories/${encodeURIComponent(username)}`);
};

// Mark one Story as viewed by the current user
export const markStoryAsViewed = async (storyId) => {
  return apiRequest(`/stories/${storyId}/view`, {
    method: "PATCH",
  });
};

// Delete one of your own Stories
export const deleteStory = async (storyId) => {
  return apiRequest(`/stories/${storyId}`, {
    method: "DELETE",
  });
};
