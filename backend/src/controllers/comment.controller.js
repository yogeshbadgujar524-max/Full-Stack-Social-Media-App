import {
  createComment,
  getPostComments,
  updateComment,
  deleteComment,
} from "../services/comment.service.js";

export const createCommentController = async (req, res, next) => {
  try {
    const comment = await createComment(
      req.params.postId,
      req.user.userId,
      req.body.content
    );

    await comment.populate("author", "name username avatar");

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    next(error);
  }
};

export const getPostCommentsController = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const result = await getPostComments(
      req.params.postId,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCommentController = async (req, res, next) => {
  try {
    const comment = await updateComment(
      req.params.commentId,
      req.user.userId,
      req.body.content
    );

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      comment,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCommentController = async (req, res, next) => {
  try {
    await deleteComment(
      req.params.commentId,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};