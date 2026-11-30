
import User from "../models/User.model.js";
import Follow from "../models/Follow.model.js";


export const getUserProfile = async (username, currentUserId) => {
  const user = await User.findOne({
    username: username.toLowerCase(),
  }).select("name username avatar bio createdAt settings");

  if (!user) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  const [followersCount, followingCount, isFollowing] =
    await Promise.all([
      Follow.countDocuments({ following: user._id }),
      Follow.countDocuments({ follower: user._id }),
      Follow.exists({
        follower: currentUserId,
        following: user._id,
      }),
    ]);

  const profile = {
    ...user.toObject(),
    followersCount,
    followingCount,
    isFollowing: Boolean(isFollowing),
  };

  // Never expose private settings on another user's profile.
  if (String(user._id) !== String(currentUserId)) {
    delete profile.settings;
  }

  return profile;
};


export const updateUserProfile = async (userId, data) => {
  if (data.username) {
    const existingUser = await User.findOne({
      username: data.username.toLowerCase(),
      _id: { $ne: userId },
    });

    if (existingUser) {
      throw Object.assign(new Error("Username already exists"), {
        statusCode: 409,
      });
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: data },
    {
      new: true,
      runValidators: true,
    }
  ).select("name username email avatar bio createdAt");

  if (!user) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  return user;
};


// For the setting feature
export const updateUserSettings = async (userId, data) => {
  // Convert each setting into a nested MongoDB update.
  const settingsUpdate = {};

  Object.entries(data).forEach(([key, value]) => {
    settingsUpdate[`settings.${key}`] = value;
  });

  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: settingsUpdate,
    },
    {
      new: true,
      runValidators: true,
      upsert: false,
    }
  ).select("name username avatar bio settings");

  if (!user) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  return user;
};


export const searchUsers = async (query, currentUserId) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return User.find({
    _id: { $ne: currentUserId },
    $or: [
      { name: { $regex: escapedQuery, $options: "i" } },
      { username: { $regex: escapedQuery, $options: "i" } },
    ],
  })
    .select("name username avatar bio")
    .limit(20);
};


export const updateUserAvatar = async (userId, avatarUrl) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        avatar: avatarUrl,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("name username avatar bio createdAt");

  if (!user) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  return user;
};
