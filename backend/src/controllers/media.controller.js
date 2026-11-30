
import mongoose from "mongoose";
import { getGridFSBucket } from "../config/gridfs.js";
import Message from "../models/Message.model.js";
import Conversation from "../models/Conversation.model.js";

import Highlight from "../models/Highlight.model.js";
import Follow from "../models/Follow.model.js";

import Story from "../models/Story.model.js";
import User from "../models/User.model.js";

export const getMediaController = async (req, res, next) => {
    try {
        const { fileId } = req.params;

        if (!mongoose.isValidObjectId(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID",
            });
        }

        const bucket = getGridFSBucket();
        const objectId = new mongoose.Types.ObjectId(fileId);

        const files = await bucket
            .find({ _id: objectId })
            .toArray();

        if (!files.length) {
            return res.status(404).json({
                success: false,
                message: "Media not found",
            });
        }

        const file = files[0];
        const fileSize = file.length;
        const contentType =
            file.contentType || "application/octet-stream";

        res.set({
            "Content-Type": contentType,
            "Accept-Ranges": "bytes",
            "Cache-Control":
                req.isPrivateHighlightMedia || req.isPrivateStoryMedia
                    ? "private, no-store"
                    : "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
            "Cross-Origin-Resource-Policy": "cross-origin",
        });

        const range = req.headers.range;

        // Normal request: send the complete file.
        if (!range) {
            res.status(200);
            res.set("Content-Length", fileSize);

            const stream = bucket.openDownloadStream(objectId);

            stream.on("error", (error) => {
                if (res.headersSent) {
                    res.destroy(error);
                } else {
                    next(error);
                }
            });

            return stream.pipe(res);
        }

        // Parse a single byte range.
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);

        if (!match || (!match[1] && !match[2])) {
            res.set("Content-Range", `bytes */${fileSize}`);
            return res.status(416).end();
        }

        let start;
        let end;

        if (!match[1]) {
            // Suffix range, for example: bytes=-500
            const suffixLength = Number(match[2]);

            if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
                res.set("Content-Range", `bytes */${fileSize}`);
                return res.status(416).end();
            }

            start = Math.max(fileSize - suffixLength, 0);
            end = fileSize - 1;
        } else {
            start = Number(match[1]);
            end = match[2] ? Number(match[2]) : fileSize - 1;
            end = Math.min(end, fileSize - 1);
        }

        if (
            !Number.isSafeInteger(start) ||
            !Number.isSafeInteger(end) ||
            start < 0 ||
            start >= fileSize ||
            end < start
        ) {
            res.set("Content-Range", `bytes */${fileSize}`);
            return res.status(416).end();
        }

        const contentLength = end - start + 1;

        res.status(206);

        res.set({
            "Content-Range": `bytes ${start}-${end}/${fileSize}`,
            "Content-Length": contentLength,
        });

        // GridFS end position is exclusive.
        const stream = bucket.openDownloadStream(objectId, {
            start,
            end: end + 1,
        });

        stream.on("error", (error) => {
            if (res.headersSent) {
                res.destroy(error);
            } else {
                next(error);
            }
        });

        stream.pipe(res);
    } catch (error) {
        next(error);
    }
};

export const getChatMediaController = async (req, res, next) => {
    try {
        const { fileId } = req.params;

        if (!mongoose.isValidObjectId(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID",
            });
        }

        // Find the message containing this attachment.
        const message = await Message.findOne({
            "attachments.fileId": new mongoose.Types.ObjectId(fileId),
        }).select("conversation");

        if (!message) {
            return res.status(404).json({
                success: false,
                message: "Chat attachment not found",
            });
        }

        // Verify that the requesting user belongs to the conversation.
        const conversation = await Conversation.findOne({
            _id: message.conversation,
            participants: req.user.userId,
        }).select("_id");

        if (!conversation) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to access this attachment",
            });
        }

        // Reuse the existing GridFS streaming and range handling.
        return getMediaController(req, res, next);
    } catch (error) {
        next(error);
    }
};


export const getHighlightMediaController = async (req, res, next) => {
    try {
        const { fileId } = req.params;
        const viewerId = req.user.userId;

        if (!mongoose.isValidObjectId(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID",
            });
        }

        // Find the Highlight containing this image.
        const highlight = await Highlight.findOne({
            "images.fileId": new mongoose.Types.ObjectId(fileId),
        }).select("owner");

        if (!highlight) {
            return res.status(404).json({
                success: false,
                message: "Highlight image not found",
            });
        }

        const isOwner =
            highlight.owner.toString() === viewerId.toString();

        if (!isOwner) {
            // Only followers can view another user's Highlight images.
            const followsOwner = await Follow.exists({
                follower: viewerId,
                following: highlight.owner,
            });

            if (!followsOwner) {
                return res.status(404).json({
                    success: false,
                    message: "Highlight image not found",
                });
            }
        }

        // Tell the shared streaming controller this is private media.
        req.isPrivateHighlightMedia = true;

        return getMediaController(req, res, next);
    } catch (error) {
        next(error);
    }
};


export const getStoryMediaController = async (req, res, next) => {
    try {
        const { fileId } = req.params;
        const viewerId = req.user.userId;

        if (!mongoose.isValidObjectId(fileId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media ID",
            });
        }

        // Find an active Story containing this media file.
        const story = await Story.findOne({
            "media.fileId": new mongoose.Types.ObjectId(fileId),
            expiresAt: { $gt: new Date() },
        }).select("owner");

        if (!story) {
            return res.status(404).json({
                success: false,
                message: "Story media not found or expired",
            });
        }

        const isOwner =
            story.owner.toString() === viewerId.toString();

        if (!isOwner) {
            // Check whether the Story owner's profile is private.
            const owner = await User.findById(story.owner)
                .select("settings");

            if (!owner) {
                return res.status(404).json({
                    success: false,
                    message: "Story media not found",
                });
            }

            if (owner.settings?.privateAccount) {
                // Only followers can access private profile Stories.
                const followsOwner = await Follow.exists({
                    follower: viewerId,
                    following: story.owner,
                });

                if (!followsOwner) {
                    return res.status(404).json({
                        success: false,
                        message: "Story media not found",
                    });
                }
            }
        }

        // Prevent caching of Story media.
        req.isPrivateStoryMedia = true;

        // Reuse existing GridFS streaming and video range handling.
        return getMediaController(req, res, next);

    } catch (error) {
        next(error);
    }
};
