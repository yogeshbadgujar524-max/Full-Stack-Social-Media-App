import {
  createPost,
  getUserPosts,
  updatePost,
  deletePost,
  getPostById,
  getFeedPosts,
  getRandomPosts,
} from "../services/post.service.js";

// Create post
export const createPostController = async (req, res, next) => {
  try {
    const post = await createPost(req.user.userId, req.body, req.files || []);

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    next(error);
  }
};

// Get feed
export const getFeedController = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const result = await getFeedPosts(page, limit);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Get user's posts
export const getUserPostsController = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const result = await getUserPosts(req.params.userId, page, limit);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Update post
export const updatePostController = async (req, res, next) => {
  try {
    const post = await updatePost(
      req.params.postId,
      req.user.userId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Post updated successfully",
      post,
    });
  } catch (error) {
    next(error);
  }
};

// Delete post
export const deletePostController = async (req, res, next) => {
  try {
    await deletePost(req.params.postId, req.user.userId);

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};


// Get random community posts
export const getRandomPostsController = async (req, res, next) => {
  try {
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 6, 1),
      6
    );

    const posts = await getRandomPosts(
      limit,
      req.user.userId
    );

    res.status(200).json({
      success: true,
      posts,
    });
  } catch (error) {
    next(error);
  }
};


export const getPostByIdController = async (req, res, next) => {
  try {
    const post = await getPostById(
      req.params.postId,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      post,
    });
  } catch (error) {
    next(error);
  }
};