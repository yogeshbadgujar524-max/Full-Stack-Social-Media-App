
import {
  savePost,
  unsavePost,
  getSavedPosts,
} from "../services/post.service.js";

// Save a post
export const savePostController = async (req, res, next) => {
  try {
    await savePost(req.params.postId, req.user.userId);

    return res.status(200).json({
      success: true,
      message: "Post saved successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Unsave a post
export const unsavePostController = async (req, res, next) => {
  try {
    await unsavePost(req.params.postId, req.user.userId);

    return res.status(200).json({
      success: true,
      message: "Post removed from saved posts",
    });
  } catch (error) {
    next(error);
  }
};

// Get the current user's saved posts
export const getSavedPostsController = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const result = await getSavedPosts(req.user.userId, page, limit);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
