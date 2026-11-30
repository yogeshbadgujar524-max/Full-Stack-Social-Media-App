import mongoose from "mongoose";

import Highlight from "../models/Highlight.model.js";
import User from "../models/User.model.js";
import Follow from "../models/Follow.model.js";

import {
  uploadMediaToGridFS,
  deleteMediaFromGridFS,
} from "./media.service.js";

// Create a Highlight and upload its images to GridFS.
export const createHighlight = async (ownerId, files) => {
  const uploadedImages = [];

  try {
    // Upload images one by one so we can clean up if an upload fails.
    for (const file of files) {
      const uploaded = await uploadMediaToGridFS(file);

      uploadedImages.push({
        fileId: uploaded.fileId,
        filename: uploaded.filename,
        contentType: uploaded.contentType,
      });
    }

    const highlight = await Highlight.create({
      owner: ownerId,
      images: uploadedImages,
    });

    return highlight;
  } catch (error) {
    // Prevent orphaned GridFS files if the database operation fails.
    await Promise.all(
      uploadedImages.map((image) =>
        deleteMediaFromGridFS(image.fileId)
      )
    );

    throw error;
  }
};

// Return Highlights only if the viewer owns or follows the profile.
export const getUserHighlights = async (username, viewerId) => {
  const profileOwner = await User.findOne({
    username: username.toLowerCase(),
  }).select("_id");

  if (!profileOwner) {
    throw Object.assign(new Error("User not found"), {
      statusCode: 404,
    });
  }

  const isOwner = profileOwner._id.toString() === viewerId.toString();

  if (!isOwner) {
    const followsOwner = await Follow.exists({
      follower: viewerId,
      following: profileOwner._id,
    });

    if (!followsOwner) {
      // Do not reveal whether private Highlights exist.
      throw Object.assign(new Error("Highlights not found"), {
        statusCode: 404,
      });
    }
  }

  const highlights = await Highlight.find({
    owner: profileOwner._id,
  })
    .sort({ createdAt: -1 })
    .lean();

  return highlights;
};

// Delete a Highlight only when it belongs to the requesting user.
export const deleteHighlight = async (highlightId, ownerId) => {
  if (!mongoose.isValidObjectId(highlightId)) {
    throw Object.assign(new Error("Invalid Highlight ID"), {
      statusCode: 400,
    });
  }

  const highlight = await Highlight.findOne({
    _id: highlightId,
    owner: ownerId,
  });

  if (!highlight) {
    throw Object.assign(new Error("Highlight not found"), {
      statusCode: 404,
    });
  }

  await Highlight.deleteOne({ _id: highlight._id });

  // Remove the associated images from GridFS.
  await Promise.all(
    highlight.images.map((image) =>
      deleteMediaFromGridFS(image.fileId)
    )
  );

  return true;
};