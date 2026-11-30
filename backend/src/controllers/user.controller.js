
import {
  getUserProfile,
  updateUserProfile,
  updateUserSettings,
  searchUsers,
} from "../services/user.service.js";

import {
  uploadMediaToGridFS,
  deleteMediaFromGridFS,
} from "../services/media.service.js";

import { updateUserAvatar } from "../services/user.service.js";

// GET /api/users/me
export const getMyProfile = async (req, res, next) => {
  try {
    const user = await getUserProfile(
      req.user.username,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/:username
export const getProfile = async (req, res, next) => {
  try {
    const user = await getUserProfile(
      req.params.username,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/users/me
export const updateProfile = async (req, res, next) => {
  try {
    const user = await updateUserProfile(
      req.user.userId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/search?q=john
export const searchUsersController = async (req, res, next) => {
  try {
    const query = req.query.q?.trim();

    if (!query || query.length < 2 || query.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Search query must contain 2 to 50 characters",
      });
    }

    const users = await searchUsers(query, req.user.userId);

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};


// PATCH /api/users/me/settings
export const updateSettings = async (req, res, next) => {
  try {
    const settings = await updateUserSettings(
      req.user.userId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      user: settings,
    });
  } catch (error) {
    next(error);
  }
};


export const uploadMyAvatarController = async (req, res, next) => {
  let uploadedFile = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    // Step 1: Upload image to GridFS
    uploadedFile = await uploadMediaToGridFS(req.file);

    // Step 2: Create the accessible backend media URL
    const avatarUrl =
      `${req.protocol}://${req.get("host")}/api/media/${uploadedFile.fileId}`;

    // Step 3: Update the logged-in user's avatar
    const user = await updateUserAvatar(
      req.user.userId,
      avatarUrl
    );

    return res.status(200).json({
      success: true,
      message: "Profile picture updated successfully.",
      user,
    });

  } catch (error) {
    // Remove uploaded file if database update fails
    if (uploadedFile?.fileId) {
      await deleteMediaFromGridFS(uploadedFile.fileId);
    }

    next(error);
  }
};
