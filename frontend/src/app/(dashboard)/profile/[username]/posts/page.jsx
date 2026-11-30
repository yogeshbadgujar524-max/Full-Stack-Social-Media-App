
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Loader2,
  Plus,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import {
  getUserProfile,
  getUserPosts,
} from "@/services/userService";

import PostCard from "@/components/feed/PostCard";

export default function MyPostsPage() {
  const params = useParams();
  const username = params.username;

  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwner =
    profile?._id &&
    user?._id &&
    String(profile._id) === String(user._id);

  const fetchPosts = useCallback(async () => {
    if (!username) return;

    try {
      setLoading(true);
      setError("");

      const profileResponse = await getUserProfile(username);

      const profileData =
        profileResponse.user ||
        profileResponse.data?.user ||
        profileResponse.data ||
        profileResponse.profile ||
        profileResponse;

      if (!profileData?._id) {
        throw new Error("Unable to find this user profile.");
      }

      setProfile(profileData);

      const postsResponse = await getUserPosts(profileData._id);

      const fetchedPosts =
        postsResponse.posts ||
        postsResponse.data?.posts ||
        postsResponse.data ||
        [];

      setPosts(
        Array.isArray(fetchedPosts) ? fetchedPosts : []
      );
    } catch (err) {
      setError(err.message || "Unable to load posts.");
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDelete = (postId) => {
    setPosts((previousPosts) =>
      previousPosts.filter((post) => post._id !== postId)
    );
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* Page navigation */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/profile/${encodeURIComponent(username)}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
        >
          <ArrowLeft size={18} />
          Back to profile
        </Link>

        {isOwner && (
          <Link
            href="/create-post"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            <Plus size={17} />
            Create Post
          </Link>
        )}
      </div>

      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          {isOwner ? "My Posts" : `${profile?.name || "User"}'s Posts`}
        </h1>

        <p className="text-slate-500 mt-2">
          {posts.length} {posts.length === 1 ? "post" : "posts"} shared
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 flex flex-col items-center justify-center">
          <Loader2
            size={30}
            className="animate-spin text-indigo-600"
          />
          <p className="text-slate-500 mt-3">
            Loading posts...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center">
          <p className="text-red-600">{error}</p>

          <button
            onClick={fetchPosts}
            className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && posts.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FileText size={28} />
          </div>

          <h2 className="text-xl font-semibold text-slate-900 mt-5">
            No posts yet
          </h2>

          <p className="text-slate-500 mt-2">
            {isOwner
              ? "Share your first post with the community."
              : "This user hasn't shared any posts yet."}
          </p>

          {isOwner && (
            <Link
              href="/create-post"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
            >
              <Plus size={17} />
              Create your first post
            </Link>
          )}
        </div>
      )}

      {/* Posts */}
      {!loading && !error && posts.length > 0 && (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </main>
  );
}
