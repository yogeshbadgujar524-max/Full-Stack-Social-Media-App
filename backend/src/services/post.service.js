import Post from "../models/Post.model.js";
import Comment from "../models/Comment.model.js";
import { uploadMediaToGridFS } from "./media.service.js";
import mongoose from "mongoose";
import SavedPost from "../models/SavedPost.model.js";
import Follow from "../models/Follow.model.js";

// Reusable helper: add comment counts to posts

const addCommentCounts = async (posts) => {
  if (!posts.length) return [];

  const postIds = posts.map((post) => post._id);

  const commentCounts = await Comment.aggregate([
    {
      $match: {
        post: { $in: postIds },
      },
    },
    {
      $group: {
        _id: "$post",
        count: { $sum: 1 },
      },
    },
  ]);

  const countMap = new Map(
    commentCounts.map((item) => [
      item._id.toString(),
      item.count,
    ])
  );

  return posts.map((post) => ({
    ...(typeof post.toObject === "function"
      ? post.toObject()
      : post),
    commentsCount: countMap.get(post._id.toString()) || 0,
  }));
};


// Create a new post

export const createPost = async (userId, data, files = []) => {
  // Require either content or media
  if (!data.content?.trim() && files.length === 0) {
    throw Object.assign(
      new Error("Please add some text or upload media"),
      { statusCode: 400 }
    );
  }

  const uploadedMedia = [];

  try {
    // Upload all selected files to GridFS
    for (const file of files) {
      const uploadedFile = await uploadMediaToGridFS(file);

      uploadedMedia.push({
        fileId: uploadedFile.fileId,
        type: file.mimetype.startsWith("image/")
          ? "image"
          : "video",
        contentType: uploadedFile.contentType,
        filename: uploadedFile.filename,
      });
    }

    // Create post with media references
    const post = await Post.create({
      author: userId,
      content: data.content || "",
      media: uploadedMedia,
    });

    await post.populate("author", "name username avatar");

    return post;
  } catch (error) {
    // Roll back uploaded files if post creation fails
    const bucket = (await import("../config/gridfs.js")).getGridFSBucket();

    await Promise.allSettled(
      uploadedMedia.map((media) =>
        bucket.delete(media.fileId)
      )
    );

    throw error;
  }
};




// Get all posts (feed)
export const getFeedPosts = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [posts, totalPosts] = await Promise.all([
    Post.find()
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Post.countDocuments(),
  ]);

  const postsWithCount = await addCommentCounts(posts);

  return {
    posts: postsWithCount,
    pagination: {
      totalPosts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      hasMore: page * limit < totalPosts,
    },
  };
};


// Get random community posts
export const getRandomPosts = async (limit = 6, userId) => {
  const posts = await Post.aggregate([
    // Exclude posts created by the logged-in user
    {
      $match: {
        author: { $ne: new mongoose.Types.ObjectId(userId) },
      },
    },

    // Select random posts from remaining users
    {
      $sample: { size: limit },
    },
  ]);

  await Post.populate(posts, {
    path: "author",
    select: "name username avatar",
  });

  return addCommentCounts(posts);
};


// Get posts by a specific user
export const getUserPosts = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [posts, totalPosts] = await Promise.all([
    Post.find({ author: userId })
      .populate("author", "name username avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Post.countDocuments({ author: userId }),
  ]);

  // Add comment counts to profile posts
  const postsWithCount = await addCommentCounts(posts);

  return {
    posts: postsWithCount,
    pagination: {
      totalPosts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      hasMore: page * limit < totalPosts,
    },
  };
};


// Get a single post by ID
export const getPostById = async (postId, userId) => {
  if (!mongoose.isValidObjectId(postId)) {
    throw Object.assign(new Error("Invalid post ID"), {
      statusCode: 400,
    });
  }

  const post = await Post.findById(postId).populate(
    "author",
    "name username avatar"
  );

  if (!post) {
    throw Object.assign(new Error("Post not found"), {
      statusCode: 404,
    });
  }

  // Get comment count, saved status, and follow status
  const [postWithCounts] = await addCommentCounts([post]);

  const [isSaved, isFollowing] = await Promise.all([
    SavedPost.exists({
      user: userId,
      post: postId,
    }),

    Follow.exists({
      follower: userId,
      following: post.author._id,
    }),
  ]);

  const isLiked = post.likes.some(
    (likeUserId) => String(likeUserId) === String(userId)
  );

  return {
    ...postWithCounts,
    isLiked,
    isSaved: Boolean(isSaved),
    isFollowing: Boolean(isFollowing),
  };
};

// Update a post (only its author)
export const updatePost = async (postId, userId, data) => {
  const post = await Post.findOneAndUpdate(
    { _id: postId, author: userId },
    { $set: data },
    { new: true, runValidators: true }
  ).populate("author", "name username avatar");

  if (!post) {
    throw Object.assign(new Error("Post not found or access denied"), {
      statusCode: 404,
    });
  }

  return post;
};

// Delete a post (only its author)
export const deletePost = async (postId, userId) => {
  const post = await Post.findOneAndDelete({
    _id: postId,
    author: userId,
  });

  if (!post) {
    throw Object.assign(new Error("Post not found or access denied"), {
      statusCode: 404,
    });
  }

  // Remove saved references when the post is deleted.
  await SavedPost.deleteMany({ post: postId });

  return post;
};



// Save a post for the logged-in user
export const savePost = async (postId, userId) => {
  if (!mongoose.isValidObjectId(postId)) {
    throw Object.assign(new Error("Invalid post ID"), {
      statusCode: 400,
    });
  }

  const postExists = await Post.exists({ _id: postId });

  if (!postExists) {
    throw Object.assign(new Error("Post not found"), {
      statusCode: 404,
    });
  }

  try {
    return await SavedPost.create({
      user: userId,
      post: postId,
    });
  } catch (error) {
    // Treat an already-saved post as a successful save.
    if (error.code === 11000) {
      return SavedPost.findOne({
        user: userId,
        post: postId,
      });
    }

    throw error;
  }
};

// Remove a saved post
export const unsavePost = async (postId, userId) => {
  if (!mongoose.isValidObjectId(postId)) {
    throw Object.assign(new Error("Invalid post ID"), {
      statusCode: 400,
    });
  }

  await SavedPost.deleteOne({
    user: userId,
    post: postId,
  });

  return true;
};

// Get the logged-in user's saved posts
export const getSavedPosts = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [savedEntries, totalPosts] = await Promise.all([
    SavedPost.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "post",
        populate: {
          path: "author",
          select: "name username avatar",
        },
      }),

    SavedPost.countDocuments({ user: userId }),
  ]);

  // Remove references to posts that no longer exist.
  const validEntries = savedEntries.filter((entry) => entry.post);

  const postsWithCounts = await addCommentCounts(
    validEntries.map((entry) => entry.post)
  );

  return {
    posts: postsWithCounts.map((post, index) => ({
      ...post,
      savedAt: validEntries[index].createdAt,
    })),

    pagination: {
      totalPosts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      hasMore: page * limit < totalPosts,
    },
  };
};

