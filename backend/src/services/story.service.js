
import mongoose from "mongoose";
import Story from "../models/Story.model.js";
import User from "../models/User.model.js";
import Follow from "../models/Follow.model.js";

import {
  uploadMediaToGridFS,
  deleteMediaFromGridFS,
} from "./media.service.js";

// Create a new Story
export const createStory = async (ownerId, files) => {
  if (!files || files.length === 0) {
    throw Object.assign(new Error("Please select at least one image or video"), {
      statusCode: 400,
    });
  }

  const uploadedMedia = [];

  try {
    // Upload every selected file to GridFS.
    for (const file of files) {
      const uploaded = await uploadMediaToGridFS(file);

      uploadedMedia.push({
        fileId: uploaded.fileId,
        filename: uploaded.filename,
        contentType: uploaded.contentType,
      });
    }

    // Story expires 24 hours after creation.
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const story = await Story.create({
      owner: ownerId,
      media: uploadedMedia,
      expiresAt,
    });

    return story;
  } catch (error) {
    // Roll back uploaded files if Story creation fails.
    await Promise.allSettled(
      uploadedMedia.map((item) =>
        deleteMediaFromGridFS(item.fileId)
      )
    );

    throw error;
  }
};


// Get active Stories for a username
export const getUserStories = async (username, viewerId) => {
  const profileOwner = await User.findOne({
    username: username.toLowerCase(),
  }).select("_id settings");

  if (!profileOwner) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  const isOwner =
    profileOwner._id.toString() === viewerId.toString();

  // Respect private profiles.
  if (!isOwner && profileOwner.settings?.privateAccount) {
    const followsOwner = await Follow.exists({
      follower: viewerId,
      following: profileOwner._id,
    });

    if (!followsOwner) {
      throw Object.assign(new Error("Stories not found"), {
        statusCode: 404,
      });
    }
  }

  const stories = await Story.find({
    owner: profileOwner._id,
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: 1 })
    .lean();

  return stories;
};


// Mark a Story as viewed
export const markStoryAsViewed = async (storyId, viewerId) => {
  if (!mongoose.isValidObjectId(storyId)) {
    throw Object.assign(new Error("Invalid Story ID"), {
      statusCode: 400,
    });
  }

  const story = await Story.findOne({
    _id: storyId,
    expiresAt: { $gt: new Date() },
  });

  if (!story) {
    throw Object.assign(new Error("Story not found or expired"), {
      statusCode: 404,
    });
  }

  // The owner does not need to count as a viewer.
  if (story.owner.toString() === viewerId.toString()) {
    return story;
  }

  // Avoid storing duplicate views from the same user.
  await Story.updateOne(
    { _id: storyId },
    { $addToSet: { viewers: viewerId } }
  );

  return Story.findById(storyId);
};


// Delete one Story (owner only)
export const deleteStory = async (storyId, ownerId) => {
  if (!mongoose.isValidObjectId(storyId)) {
    throw Object.assign(new Error("Invalid Story ID"), {
      statusCode: 400,
    });
  }

  const story = await Story.findOne({
    _id: storyId,
    owner: ownerId,
  });

  if (!story) {
    throw Object.assign(new Error("Story not found"), {
      statusCode: 404,
    });
  }

  await Story.deleteOne({ _id: story._id });

  // Remove all associated GridFS files.
  await Promise.allSettled(
    story.media.map((item) =>
      deleteMediaFromGridFS(item.fileId)
    )
  );

  return true;
};

// Clean up expired Stories and their GridFS media.

export const cleanupExpiredStories = async () => {
  const expiredStories = await Story.find({
    expiresAt: { $lte: new Date() },
  });

  let deletedCount = 0;

  for (const story of expiredStories) {
    // Delete media first. If deletion fails, keep the Story document
    // so the next cleanup run can retry.
    await Promise.all(
      story.media.map((item) =>
        deleteMediaFromGridFS(item.fileId)
      )
    );

    await Story.deleteOne({ _id: story._id });

    deletedCount++;
  }

  return deletedCount;
};
