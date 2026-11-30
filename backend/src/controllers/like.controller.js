import {
  likePost,
  unlikePost,
} from "../services/like.service.js";

export const likePostController = async (req, res, next) => {
  try {
    const result = await likePost(
      req.params.postId,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Post liked successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const unlikePostController = async (req, res, next) => {
  try {
    const result = await unlikePost(
      req.params.postId,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Post unliked successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};