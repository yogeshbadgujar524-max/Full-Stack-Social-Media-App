import { apiRequest } from "@/services/api";

// Get the logged-in user's profile
export const getMyProfile = async () => {
  return apiRequest("/users/me");
};

// Get another user's public profile
export const getUserProfile = async (username) => {
  return apiRequest(`/users/${encodeURIComponent(username)}`);
};

// Update the logged-in user's profile
export const updateMyProfile = async (profileData) => {
  return apiRequest("/users/me", {
    method: "PATCH",
    body: JSON.stringify(profileData),
  });
};

// Get posts created by a particular user
export const getUserPosts = async (userId) => {
  return apiRequest(`/posts/user/${userId}`);
};

// Follow another user
export const followUser = async (userId) => {
  return apiRequest(`/users/${userId}/follow`, {
    method: "POST",
  });
};

// Unfollow another user
export const unfollowUser = async (userId) => {
  return apiRequest(`/users/${userId}/follow`, {
    method: "DELETE",
  });
};

// Search Users
export const searchUsers = async (query) => {
  return apiRequest(
    `/users/search?q=${encodeURIComponent(query)}`
  );
};


// Update profile settings
export const updateMySettings = async (settingsData) => {
  return apiRequest("/users/me/settings", {
    method: "PATCH",
    body: JSON.stringify(settingsData),
  });
};


export const getUserFollowers = async (username) => {
  return apiRequest(
    `/users/${encodeURIComponent(username)}/followers`
  );
};

export const getUserFollowing = async (username) => {
  return apiRequest(
    `/users/${encodeURIComponent(username)}/following`
  );
};


export const uploadMyAvatar = async (imageFile) => {
  const formData = new FormData();

  formData.append("avatar", imageFile);

  return apiRequest("/users/me/avatar", {
    method: "POST",
    body: formData,
  });
};
