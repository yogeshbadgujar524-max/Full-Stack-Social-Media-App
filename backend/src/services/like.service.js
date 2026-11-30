
import mongoose from "mongoose";
import Post from "../models/Post.model.js";
import { createNotification } from "./notification.service.js";

export const likePost = async (postId, userId) => {
  if (!mongoose.isValidObjectId(postId)) {
    throw Object.assign(new Error("Invalid post ID"), {
      statusCode: 400,
    });
  }

  // Add like only if this user hasn't already liked the post.
  const post = await Post.findOneAndUpdate(
    {
      _id: postId,
      likes: { $ne: userId },
    },
    {
      $addToSet: { likes: userId },
    },
    { new: true }
  );

  if (!post) {
    // Check whether the post exists or is already liked.
    const existingPost = await Post.findById(postId).select("likes");

    if (!existingPost) {
      throw Object.assign(new Error("Post not found"), {
        statusCode: 404,
      });
    }

    return {
      likesCount: existingPost.likes.length,
      isLiked: true,
    };
  }

  // Create notification only for a newly added like.
  await createNotification({
    recipient: post.author,
    sender: userId,
    type: "like",
    post: post._id,
  });

  return {
    likesCount: post.likes.length,
    isLiked: true,
  };
};

export const unlikePost = async (postId, userId) => {
  if (!mongoose.isValidObjectId(postId)) {
    throw Object.assign(new Error("Invalid post ID"), {
      statusCode: 400,
    });
  }

  const post = await Post.findByIdAndUpdate(
    postId,
    {
      $pull: { likes: userId },
    },
    { new: true }
  );

  if (!post) {
    throw Object.assign(new Error("Post not found"), {
      statusCode: 404,
    });
  }

  return {
    likesCount: post.likes.length,
    isLiked: false,
  };
};
