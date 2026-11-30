
import { apiRequest } from "@/services/api";

// Fetch posts from the feed
export const getFeed = async (page = 1, limit = 10) => {
  return apiRequest(`/posts/feed?page=${page}&limit=${limit}`);
};

// Create a new post
export const createPost = async (postData) => {
  return apiRequest("/posts", {
    method: "POST",
    body: JSON.stringify(postData),
  });
};

// Delete a post
export const deletePost = async (postId) => {
  return apiRequest(`/posts/${postId}`, {
    method: "DELETE",
  });
};

// Like a post
export const likePost = async (postId) => {
  return apiRequest(`/posts/${postId}/like`, {
    method: "POST",
  });
};

// Unlike a post
export const unlikePost = async (postId) => {
  return apiRequest(`/posts/${postId}/like`, {
    method: "DELETE",
  });
};

// Fetch comments
export const getComments = async (postId) => {
  return apiRequest(`/posts/${postId}/comments`);
};

// Add a comment
export const addComment = async (postId, content) => {
  return apiRequest(`/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
};


// Edit an existing comment
export const updateComment = async (commentId, content) => {
  return apiRequest(`/comments/${commentId}`, {
    method: "PATCH",
    body: JSON.stringify({ content }),
  });
};

// Delete an existing comment
export const deleteComment = async (commentId) => {
  return apiRequest(`/comments/${commentId}`, {
    method: "DELETE",
  });
};


// Random posts
export const getRandomPosts = async (limit = 6) => {
  return apiRequest(`/posts/random?limit=${limit}`);
};


// Save a post
export const savePost = async (postId) =>
  apiRequest(`/saved-posts/${postId}`, {
    method: "POST",
  });

// Remove a post from saved posts
export const unsavePost = async (postId) =>
  apiRequest(`/saved-posts/${postId}`, {
    method: "DELETE",
  });

// Get the logged-in user's saved posts
export const getSavedPosts = async (page = 1, limit = 10) =>
  apiRequest(`/saved-posts?page=${page}&limit=${limit}`);


// Get a single post by ID
export const getPostById = async (postId) =>
  apiRequest(`/posts/${postId}`);