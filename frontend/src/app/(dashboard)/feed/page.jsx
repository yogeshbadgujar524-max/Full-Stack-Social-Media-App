
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  Loader2,
  RefreshCw,
  MessageCircle,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import {
  getFeed,
  getSavedPosts,
} from "@/services/postService";
import PostCard from "@/components/feed/PostCard";

export default function FeedPage() {
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchPosts = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getFeed();

      const fetchedPosts =
        response.posts ||
        response.data?.posts ||
        response.data ||
        [];

      setPosts(
        Array.isArray(fetchedPosts) ? fetchedPosts : []
      );

      // Fetch saved post IDs separately.
      // If this request fails, the main feed should still work.
      try {
        const savedResponse = await getSavedPosts(1, 50);

        const savedPosts =
          savedResponse.posts ||
          savedResponse.data?.posts ||
          [];

        setSavedPostIds(
          Array.isArray(savedPosts)
            ? savedPosts.map((post) => String(post._id))
            : []
        );
      } catch (savedError) {
        console.error("Unable to load saved post status:", savedError);
      }
    } catch (err) {
      setError(err.message || "Unable to load your feed.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDelete = (postId) => {
    setPosts((previousPosts) =>
      previousPosts.filter((post) => post._id !== postId)
    );
  };

  const handleSavedChange = (postId, isSaved) => {
    setSavedPostIds((previousIds) => {
      if (isSaved) {
        return previousIds.includes(String(postId))
          ? previousIds
          : [...previousIds, String(postId)];
      }

      return previousIds.filter(
        (id) => id !== String(postId)
      );
    });
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">

      {/* Feed heading */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <Users size={20} />
              <span className="text-sm font-semibold">
                Community
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Your Feed
            </h1>

            <p className="text-slate-500 mt-2">
              Discover what people in your community are sharing.
            </p>
          </div>

          {/* <button
            onClick={() => fetchPosts(true)}
            disabled={loading || refreshing}
            className="p-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition disabled:opacity-50"
            aria-label="Refresh feed"
          >
            <RefreshCw
              size={19}
              className={refreshing ? "animate-spin" : ""}
            />
          </button> */}
        </div>

        {/* Create post shortcut */}
        {user?.username && (
          <div className="mt-5 pt-5 border-t border-slate-100 flex items-center justify-between gap-3 ">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <p className="text-xs lg:text-sm md:text-sm text-slate-500 ">
                Have something to share?
              </p>
            </div>

            {/* <div className="mt-30 mr-40 lg:mt-auto lg:mr-auto"> */}
            <Link
              href={`/profile/${encodeURIComponent(user.username)}`}
              className="inline-flex items-center gap-2 shrink-0 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
              >
              <Plus size={17} />
              Create Post
            </Link>
              </div>

          // </div>
        )}
      </section>

      {/* Loading state */}
      {loading && (
        <div className="py-16 flex flex-col items-center justify-center">
          <Loader2
            size={30}
            className="animate-spin text-indigo-600"
          />
          <p className="text-slate-500 mt-3">
            Loading community posts...
          </p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center">
          <p className="text-red-600">{error}</p>

          <button
            onClick={() => fetchPosts()}
            className="mt-4 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && posts.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <MessageCircle size={28} />
          </div>

          <h2 className="text-xl font-semibold text-slate-900 mt-5">
            Your feed is quiet
          </h2>

          <p className="text-slate-500 mt-2">
            Follow people and explore their posts to build your community.
          </p>

          <Link
            href="/search"
            className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            <Users size={17} />
            Discover people
          </Link>
        </div>
      )}

      {/* Community posts */}
      {!loading && !error && posts.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">
              Recent Posts
            </h2>

            <span className="text-xs text-slate-400">
              {posts.length} {posts.length === 1 ? "post" : "posts"}
            </span>
          </div>

          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              onDelete={handleDelete}
              isSaved={savedPostIds.includes(String(post._id))}
              onSavedChange={handleSavedChange}
            />
          ))}
        </section>
      )}
    </main>
  );
}
