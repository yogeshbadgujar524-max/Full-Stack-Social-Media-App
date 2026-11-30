import mongoose from "mongoose";
import Comment from "../models/Comment.model.js";
import Post from "../models/Post.model.js";
import { createNotification } from "./notification.service.js";


export const createComment = async (postId, userId, content) => {
    if (!mongoose.isValidObjectId(postId)) {
        throw Object.assign(new Error("Invalid post ID"), {
            statusCode: 400,
        });
    }

    // Get the actual post document.
    const post = await Post.findById(postId).select("_id author");

    if (!post) {
        throw Object.assign(new Error("Post not found"), {
            statusCode: 404,
        });
    }

    // Wait until comment is saved in MongoDB.
    const comment = await Comment.create({
        post: postId,
        author: userId,
        content,
    });

    // Notify the post owner.
    await createNotification({
        recipient: post.author,
        sender: userId,
        type: "comment",
        post: post._id,
        comment: comment._id,
    });

    return comment;
};



export const getPostComments = async (postId, page = 1, limit = 10) => {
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

    const skip = (page - 1) * limit;

    const [comments, totalComments] = await Promise.all([
        Comment.find({ post: postId })
            .populate("author", "name username avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),

        Comment.countDocuments({ post: postId }),
    ]);

    return {
        comments,
        pagination: {
            totalComments,
            currentPage: page,
            totalPages: Math.ceil(totalComments / limit),
            hasMore: page * limit < totalComments,
        },
    };
};

export const updateComment = async (commentId, userId, content) => {
    if (!mongoose.isValidObjectId(commentId)) {
        throw Object.assign(new Error("Invalid comment ID"), {
            statusCode: 400,
        });
    }

    const comment = await Comment.findOneAndUpdate(
        {
            _id: commentId,
            author: userId,
        },
        {
            $set: { content },
        },
        {
            new: true,
            runValidators: true,
        }
    ).populate("author", "name username avatar");

    if (!comment) {
        throw Object.assign(
            new Error("Comment not found or access denied"),
            { statusCode: 404 }
        );
    }

    return comment;
};

export const deleteComment = async (commentId, userId) => {
    if (!mongoose.isValidObjectId(commentId)) {
        throw Object.assign(new Error("Invalid comment ID"), {
            statusCode: 400,
        });
    }

    const comment = await Comment.findOneAndDelete({
        _id: commentId,
        author: userId,
    });

    if (!comment) {
        throw Object.assign(
            new Error("Comment not found or access denied"),
            { statusCode: 404 }
        );
    }

    return comment;
};