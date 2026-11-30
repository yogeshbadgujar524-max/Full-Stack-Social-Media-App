
import mongoose from "mongoose";
import User from "../models/User.model.js";
import Follow from "../models/Follow.model.js";
import { createNotification } from "./notification.service.js";

export const followUser = async (currentUserId, targetUserId) => {
    if (currentUserId === targetUserId) {
        throw Object.assign(new Error("You cannot follow yourself"), {
            statusCode: 400,
        });
    }

    if (!mongoose.isValidObjectId(targetUserId)) {
        throw Object.assign(new Error("Invalid user ID"), {
            statusCode: 400,
        });
    }

    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
        throw Object.assign(new Error("User not found"), {
            statusCode: 404,
        });
    }

    const existingFollow = await Follow.findOne({
        follower: currentUserId,
        following: targetUserId,
    });

    if (existingFollow) {
        return { following: true };
    }

    try {
        await Follow.create({
            follower: currentUserId,
            following: targetUserId,
        });

        await createNotification({
            recipient: targetUserId,
            sender: currentUserId,
            type: "follow",
        });
    } catch (error) {
        // Handle simultaneous duplicate follow requests
        if (error.code !== 11000) {
            throw error;
        }
    }

    return { following: true };
};

export const unfollowUser = async (currentUserId, targetUserId) => {
    if (!mongoose.isValidObjectId(targetUserId)) {
        throw Object.assign(new Error("Invalid user ID"), {
            statusCode: 400,
        });
    }

    await Follow.findOneAndDelete({
        follower: currentUserId,
        following: targetUserId,
    });

    return { following: false };
};


export const getFollowers = async (username, currentUserId) => {
    const profileUser = await User.findOne({
        username: username.toLowerCase(),
    }).select("_id");

    if (!profileUser) {
        throw Object.assign(new Error("User not found"), {
            statusCode: 404,
        });
    }

    // Find users who follow this profile
    const relationships = await Follow.find({
        following: profileUser._id,
    })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate("follower", "name username avatar");

    const users = relationships
        .filter((relationship) => relationship.follower)
        .map((relationship) => relationship.follower);

    // Check which returned users the logged-in user follows
    const followedUsers = await Follow.find({
        follower: currentUserId,
        following: { $in: users.map((user) => user._id) },
    }).select("following");

    const followedIds = new Set(
        followedUsers.map((item) => String(item.following))
    );

    return {
        users: users.map((user) => ({
            ...user.toObject(),
            isFollowing: followedIds.has(String(user._id)),
        })),
        total: users.length,
    };
};

// Fetches followers data
export const getFollowing = async (username, currentUserId) => {
    const profileUser = await User.findOne({
        username: username.toLowerCase(),
    }).select("_id");

    if (!profileUser) {
        throw Object.assign(new Error("User not found"), {
            statusCode: 404,
        });
    }

    // Find profiles this user follows
    const relationships = await Follow.find({
        follower: profileUser._id,
    })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate("following", "name username avatar");

    const users = relationships
        .filter((relationship) => relationship.following)
        .map((relationship) => relationship.following);

    // Check which returned users the logged-in user follows
    const followedUsers = await Follow.find({
        follower: currentUserId,
        following: { $in: users.map((user) => user._id) },
    }).select("following");

    const followedIds = new Set(
        followedUsers.map((item) => String(item.following))
    );

    return {
        users: users.map((user) => ({
            ...user.toObject(),
            isFollowing: followedIds.has(String(user._id)),
        })),
        total: users.length,
    };
};

