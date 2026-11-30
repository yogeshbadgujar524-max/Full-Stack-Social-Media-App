
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  Bookmark,
  Loader2,
  MessageCircle,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import {
  getPostById,
  likePost,
  unlikePost,
  savePost,
  unsavePost,
} from "@/services/postService";

import FollowButton from "@/components/profile/FollowButton";
import CommentSection from "@/components/feed/CommentSection";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://full-stack-social-media-app-1-5yrm.onrender.com/api"
).replace(/\/$/, "");

export default function PostDetailPage() {
  const { postId } = useParams();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  const [likesCount, setLikesCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);

  const [likeLoading, setLikeLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const fetchPost = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPostById(postId);

      const fetchedPost =
        response.post ||
        response.data?.post ||
        response.data;

      if (!fetchedPost?._id) {
        throw new Error("Post not found.");
      }

      setPost(fetchedPost);
      setLiked(Boolean(fetchedPost.isLiked));
      setSaved(Boolean(fetchedPost.isSaved));
      setLikesCount(fetchedPost.likes?.length || 0);
      setCommentCount(fetchedPost.commentsCount || 0);
    } catch (err) {
      setError(err.message || "Unable to load this post.");
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    if (postId) {
      fetchPost();
    }
  }, [postId, fetchPost]);

  // Like / Unlike
  const handleLike = async () => {
    if (likeLoading || !post) return;

    const previousLiked = liked;
    const previousCount = likesCount;

    setLiked(!previousLiked);
    setLikesCount(
      previousCount + (previousLiked ? -1 : 1)
    );

    setLikeLoading(true);
    setError("");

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
      setLikeLoading(false);
    }
  };

  // Save / Unsave
  const handleSave = async () => {
    if (saveLoading || !post) return;

    const previousSaved = saved;

    setSaved(!previousSaved);
    setSaveLoading(true);
    setError("");

    try {
      if (previousSaved) {
        await unsavePost(post._id);
      } else {
        await savePost(post._id);
      }
    } catch (err) {
      setSaved(previousSaved);
      setError(err.message || "Unable to update saved post.");
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2
          size={32}
          className="animate-spin text-indigo-600"
        />
        <p className="mt-3 text-sm text-slate-500">
          Loading post...
        </p>
      </main>
    );
  }

  if (error && !post) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">
            Unable to open post
          </h1>

          <p className="mt-2 text-sm text-red-600">
            {error}
          </p>

          <button
            onClick={fetchPost}
            className="mt-5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            Try again
          </button>

          <div>
            <Link
              href="/feed"
              className="inline-flex items-center gap-2 mt-4 text-sm text-slate-500 hover:text-indigo-600"
            >
              <ArrowLeft size={16} />
              Back to feed
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!post) return null;

  const author = post.author || {};

  const isOwner =
    String(author._id) === String(user?._id);

  const mediaItems = post.media?.length
    ? post.media
    : (post.images || []).map((url) => ({
      type: "image",
      url,
    }));

  const getMediaUrl = (media) => {
    if (!media) return "";

    if (media.url) {
      // Handle old localhost URLs
      if (media.url.includes("localhost:5000")) {
        return media.url.replace(
          /^https?:\/\/localhost:5000\/api/,
          API_URL
        );
      }

      return media.url;
    }

    // Handle GridFS media
    if (media.fileId) {
      return `${API_URL}/media/${media.fileId}`;
    }

    return "";
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">

      {/* Back navigation */}
      <Link
        href="/feed"
        className="inline-flex items-center gap-2 mb-5 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
      >
        <ArrowLeft size={18} />
        Back to feed
      </Link>

      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.9fr]">


          {/* Media section */}
          <section className="min-w-0 bg-black flex items-center justify-center">
            {mediaItems.length > 0 ? (
              <div className="w-full flex flex-col gap-1">
                {mediaItems.map((media, index) => {
                  const mediaUrl = getMediaUrl(media);

                  const isVideo =
                    media.type === "video" ||
                    media.contentType?.startsWith("video/");

                  if (!mediaUrl) return null;

                  return (
                    <div
                      key={media.fileId || media.url || index}
                      className="w-full flex items-center justify-center bg-black"
                    >
                      {isVideo ? (
                        <video
                          src={mediaUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="w-full max-h-[75vh] object-contain"
                        >
                          Your browser does not support video playback.
                        </video>
                      ) : (
                        <img
                          src={mediaUrl}
                          alt={`Post media ${index + 1}`}
                          loading="lazy"
                          className="w-full max-h-[75vh] object-contain"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="w-full min-h-[300px] flex items-center justify-center p-8 text-center text-slate-400">
                <p>This post has no media.</p>
              </div>
            )}
          </section>


          {/* Post information */}
          <section className="min-w-0 flex flex-col">

            {/* Author */}
            <div className="flex items-center justify-between gap-3 p-4 border-b border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <Link
                  href={`/profile/${encodeURIComponent(author.username || "")}`}
                  className="w-11 h-11 shrink-0 rounded-full overflow-hidden bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold"
                >
                  {author.avatar ? (
                    <img
                      src={author.avatar}
                      alt={author.name || "User"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    author.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </Link>

                <div className="min-w-0">
                  <Link
                    href={`/profile/${encodeURIComponent(author.username || "")}`}
                    className="block text-sm font-semibold text-slate-900 hover:text-indigo-600 truncate"
                  >
                    {author.name || "Community Member"}
                  </Link>

                  <p className="text-xs text-slate-500 truncate">
                    @{author.username || "user"}
                  </p>
                </div>
              </div>

              {!isOwner && author._id && (
                <FollowButton
                  userId={author._id}
                  initialFollowing={post.isFollowing}
                  onFollowChange={(isFollowing) => {
                    setPost((previous) => ({
                      ...previous,
                      isFollowing,
                    }));
                  }}
                />
              )}
            </div>

            {/* Caption */}
            <div className="p-4 border-b border-slate-100">
              {post.content ? (
                <p className="text-sm leading-7 text-slate-700 whitespace-pre-wrap break-words">
                  <Link
                    href={`/profile/${encodeURIComponent(author.username || "")}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600 mr-1"
                  >
                    @{author.username || "user"}
                  </Link>

                  {post.content}
                </p>
              ) : (
                <p className="text-sm text-slate-400">
                  No caption for this post.
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="p-4 border-b border-slate-100">
              <div className="flex items-center gap-5">

                <button
                  onClick={handleLike}
                  disabled={likeLoading}
                  className={`inline-flex items-center gap-2 text-sm font-semibold transition ${liked
                    ? "text-red-500"
                    : "text-slate-600 hover:text-red-500"
                    } disabled:opacity-50`}
                >
                  <Heart
                    size={22}
                    fill={liked ? "currentColor" : "none"}
                  />
                  {likesCount} Likes
                </button>

                <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <MessageCircle size={22} />
                  {commentCount} Comments
                </div>

                <button
                  onClick={handleSave}
                  disabled={saveLoading}
                  aria-label={saved ? "Unsave post" : "Save post"}
                  className={`ml-auto inline-flex items-center gap-2 text-sm font-semibold transition ${saved
                    ? "text-indigo-600"
                    : "text-slate-600 hover:text-indigo-600"
                    } disabled:opacity-50`}
                >
                  <Bookmark
                    size={22}
                    fill={saved ? "currentColor" : "none"}
                  />
                  {saved ? "Saved" : "Save"}
                </button>
              </div>
            </div>

            {/* Comments */}
            <div className="p-4 flex-1 min-h-[250px]">
              <h2 className="font-semibold text-slate-900 mb-4">
                Comments
              </h2>

              <CommentSection
                postId={post._id}
                currentUser={user}
                onCountChange={setCommentCount}
              />
            </div>

            {error && (
              <p className="px-4 pb-4 text-sm text-red-600">
                {error}
              </p>
            )}
          </section>
        </div>
      </article>
    </main>
  );
}
