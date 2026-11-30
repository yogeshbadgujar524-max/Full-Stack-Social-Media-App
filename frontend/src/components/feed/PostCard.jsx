"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Heart,
    MessageCircle,
    MoreHorizontal,
    Trash2,
    Bookmark,
} from "lucide-react";

import {
    likePost,
    unlikePost,
    deletePost,
    savePost,
    unsavePost,
} from "@/services/postService";

import CommentSection from "@/components/feed/CommentSection";

const API_URL =
    (process.env.NEXT_PUBLIC_API_URL ||
        "https://full-stack-social-media-app-1-5yrm.onrender.com/api"
    ).replace(/\/$/, "");

export default function PostCard({
    post,
    currentUser,
    onDelete,
    isSaved: initialIsSaved = false,
    onSavedChange,
}) {
    const [liked, setLiked] = useState(
        post.likes?.some(
            (item) =>
                String(typeof item === "string" ? item : item._id) ===
                String(currentUser?._id)
        ) || false
    );

    const [showComments, setShowComments] = useState(false);

    const [commentCount, setCommentCount] = useState(
        post.commentsCount ?? 0
    );

    const [likesCount, setLikesCount] = useState(
        post.likes?.length || 0);


    const [saved, setSaved] = useState(initialIsSaved);
    const [saving, setSaving] = useState(false);

    // Keep local state synchronized when the parent loads saved-post status.
    useEffect(() => {
        setSaved(initialIsSaved);
    }, [initialIsSaved]);


    const [loading, setLoading] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [error, setError] = useState("");

    const author = post.author || {};

    const isOwner =
        String(author._id) === String(currentUser?._id);

    // Support GridFS media and older image URLs.
    const mediaItems = post.media?.length
        ? post.media
        : (post.images || []).map((url) => ({
            type: "image",
            url,
        }));


    const getMediaUrl = (media) => {
        if (media.url) {
            // Handle older URLs that still point to localhost.
            if (media.url.includes("localhost:5000")) {
                return media.url.replace(
                    /^https?:\/\/localhost:5000\/api/,
                    API_URL
                );
            }

            return media.url;
        }

        if (media.fileId) {
            return `${API_URL}/media/${media.fileId}`;
        }

        return "";
    };

    // Like / Unlike
    const handleLike = async () => {
        if (loading) return;

        setLoading(true);
        setError("");

        const previousLiked = liked;
        const previousCount = likesCount;

        setLiked(!previousLiked);
        setLikesCount(
            previousCount + (previousLiked ? -1 : 1)
        );

        try {
            if (previousLiked) {
                await unlikePost(post._id);
            } else {
                await likePost(post._id);
            }
        } catch (err) {
            setLiked(previousLiked);
            setLikesCount(previousCount);
            setError(err.message || "Unable to update like.");
        } finally {
            setLoading(false);
        }
    };


    const handleSave = async () => {
        if (saving) return;

        const previousSaved = saved;
        const nextSaved = !previousSaved;

        setSaved(nextSaved);
        setSaving(true);
        setError("");

        try {
            if (nextSaved) {
                await savePost(post._id);
            } else {
                await unsavePost(post._id);
            }

            onSavedChange?.(post._id, nextSaved);
        } catch (err) {
            setSaved(previousSaved);
            setError(err.message || "Unable to update saved post.");
        } finally {
            setSaving(false);
        }
    };

    // Delete post
    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this post?")) {
            return;
        }

        try {
            await deletePost(post._id);
            onDelete?.(post._id);
        } catch (err) {
            setError(err.message || "Unable to delete post.");
        }
    };

    // Relative post time
    const getRelativeTime = (date) => {
        if (!date) return "";

        const seconds = Math.floor(
            (Date.now() - new Date(date).getTime()) / 1000
        );

        if (!Number.isFinite(seconds) || seconds < 0) return "";

        if (seconds < 60) return "Just now";

        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m`;

        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h`;

        const days = Math.floor(hours / 24);
        if (days === 1) return "Yesterday";
        if (days < 7) return `${days}d`;

        return new Date(date).toLocaleDateString();
    };

    const createdAt = getRelativeTime(post.createdAt);

    return (
        <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
        >
            {/* Author header */}
            <div className="flex items-center justify-between px-4 py-3 sm:px-5">
                <div className="flex items-center gap-3 min-w-0">
                    {author.username ? (
                        <Link
                            href={`/profile/${encodeURIComponent(author.username)}`}
                            className="shrink-0"
                        >
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                                {author.avatar ? (
                                    <img
                                        src={author.avatar}
                                        alt={author.name || "User"}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    author.name?.charAt(0)?.toUpperCase() || "U"
                                )}
                            </div>
                        </Link>
                    ) : (
                        <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                            {author.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                    )}

                    <div className="min-w-0">
                        {author.username ? (
                            <Link
                                href={`/profile/${encodeURIComponent(author.username)}`}
                                className="block text-sm font-semibold text-slate-900 hover:text-indigo-600 transition truncate"
                            >
                                {author.name || "Community Member"}
                            </Link>
                        ) : (
                            <p className="text-sm font-semibold text-slate-900">
                                {author.name || "Community Member"}
                            </p>
                        )}

                        <p className="text-xs text-slate-500 mt-0.5">
                            @{author.username || "user"}
                            {createdAt && ` · ${createdAt}`}
                        </p>
                    </div>
                </div>

                {/* Post menu */}
                {isOwner && (
                    <div className="relative shrink-0">
                        <button
                            onClick={() => setShowMenu((previous) => !previous)}
                            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 transition"
                            aria-label="Post options"
                        >
                            <MoreHorizontal size={21} />
                        </button>

                        {showMenu && (
                            <>
                                <button
                                    className="fixed inset-0 z-10 cursor-default"
                                    onClick={() => setShowMenu(false)}
                                    aria-label="Close menu"
                                />

                                <div className="absolute right-0 top-10 z-20 w-40 bg-white border border-slate-200 shadow-lg rounded-xl p-1">
                                    <button
                                        onClick={handleDelete}
                                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
                                    >
                                        <Trash2 size={16} />
                                        Delete post
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Large media area */}
            {mediaItems.length > 0 && (
                <div
                    className={`w-full bg-slate-100 ${mediaItems.length === 1
                        ? "flex items-center justify-center"
                        : "grid grid-cols-2 gap-0.5"
                        }`}
                >
                    {mediaItems.map((media, index) => {
                        const mediaUrl = getMediaUrl(media);

                        const isVideo =
                            media.type === "video" ||
                            media.contentType?.startsWith("video/");

                        const isSingle = mediaItems.length === 1;

                        return (
                            <div
                                key={media.fileId || media.url || index}
                                className={`relative overflow-hidden bg-black ${isSingle
                                    ? "w-full flex items-center justify-center"
                                    : "aspect-square"
                                    }`}
                            >
                                {isVideo ? (
                                    <>
                                        <video
                                            src={mediaUrl}
                                            controls
                                            playsInline
                                            preload="metadata"
                                            className={`${isSingle
                                                ? "w-full max-h-[680px]"
                                                : "w-full h-full"
                                                } object-contain`}
                                        >
                                            Your browser does not support video playback.
                                        </video>

                                        <Link
                                            href={`/posts/${post._id}`}
                                            className="absolute right-3 top-3 z-10 rounded-lg bg-black/60 px-3 py-2 text-xs font-semibold text-white hover:bg-black/80 transition"
                                        >
                                            View post
                                        </Link>
                                    </>
                                ) : (
                                    <Link
                                        href={`/posts/${post._id}`}
                                        aria-label="Open post details"
                                        className="block w-full cursor-pointer"
                                    >
                                        <img
                                            src={mediaUrl}
                                            alt={`Post media ${index + 1}`}
                                            loading="lazy"
                                            className={`${isSingle
                                                ? "w-full max-h-[680px]"
                                                : "w-full h-full"
                                                } object-contain`}
                                        />
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Post content and actions */}
            <div className="px-4 py-3 sm:px-5">

                {/* Like, comment and saved buttons */}
                <div className="flex items-center gap-5">
                    <button
                        onClick={handleLike}
                        disabled={loading}
                        className={`inline-flex items-center gap-2 text-sm font-medium transition ${liked
                            ? "text-red-500"
                            : "text-slate-600 hover:text-red-500"
                            }`}
                    >
                        <Heart
                            size={21}
                            fill={liked ? "currentColor" : "none"}
                        />
                        {likesCount} Likes
                    </button>

                    <button
                        onClick={() =>
                            setShowComments((previous) => !previous)
                        }
                        className={`inline-flex items-center gap-2 text-sm font-medium transition ${showComments
                            ? "text-indigo-600"
                            : "text-slate-600 hover:text-indigo-600"
                            }`}
                    >
                        <MessageCircle size={21} />
                        {commentCount} Comments
                    </button>

                    <button
                        onClick={handleSave}
                        disabled={saving}
                        aria-label={saved ? "Remove saved post" : "Save post"}
                        className={`inline-flex items-center gap-2 text-sm font-medium transition ${saved
                            ? "text-indigo-600"
                            : "text-slate-600 hover:text-indigo-600"
                            } disabled:opacity-50`}
                    >
                        <Bookmark
                            size={21}
                            fill={saved ? "currentColor" : "none"}
                        />
                        {saved ? "Saved" : "Save"}
                    </button>
                </div>

                {/* Compact caption */}
                {post.content && (
                    <div className="mt-3 text-sm lg:text-md text-slate-700 leading-6 whitespace-pre-wrap break-words">
                        {author.username && (
                            <Link
                                href={`/profile/${encodeURIComponent(author.username)}`}
                                className="font-semibold text-slate-900 hover:text-indigo-600 mr-1"
                            >
                                @ {author.username}
                            </Link>
                        )}

                        {post.content}
                    </div>

                )}

                <Link
                    href={`/posts/${post._id}`}
                    className="inline-block mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                    View post
                </Link>

                {/* Comments */}
                {showComments && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                        <CommentSection
                            postId={post._id}
                            currentUser={currentUser}
                            onCountChange={setCommentCount}
                        />
                    </div>
                )}
            </div>


            {/* Error */}
            {error && (
                <p className="px-5 pb-3 text-sm text-red-600">
                    {error}
                </p>
            )}
        </motion.article>
    );
}
