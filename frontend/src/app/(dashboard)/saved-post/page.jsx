"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Loader2,
  Users,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import {
  getSavedPosts,
} from "@/services/postService";

import PostCard from "@/components/feed/PostCard";

export default function SavedPostsPage() {
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const fetchSavedPosts = useCallback(async (pageNumber = 1) => {
    try {
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      setError("");

      const response = await getSavedPosts(pageNumber, 10);

      const fetchedPosts =
        response.posts ||
        response.data?.posts ||
        [];

      const pagination =
        response.pagination ||
        response.data?.pagination ||
        {};

      setPosts((previousPosts) =>
        pageNumber === 1
          ? fetchedPosts
          : [...previousPosts, ...fetchedPosts]
      );

      setPage(pageNumber);
      setHasMore(Boolean(pagination.hasMore));
    } catch (err) {
      setError(err.message || "Unable to load saved posts.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedPosts(1);
  }, [fetchSavedPosts]);

  const handleUnsave = (postId) => {
    setPosts((previousPosts) =>
      previousPosts.filter(
        (post) => String(post._id) !== String(postId)
      )
    );
  };

  const handleSavedChange = (postId, isSaved) => {
    if (!isSaved) {
      handleUnsave(postId);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">

      {/* Page heading */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Bookmark size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Saved Posts
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Your collection of posts saved for later.
            </p>
          </div>
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div className="py-16 flex flex-col items-center justify-center">
          <Loader2
            size={30}
            className="animate-spin text-indigo-600"
          />

          <p className="text-slate-500 mt-3">
            Loading saved posts...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center">
          <p className="text-red-600">{error}</p>

          <button
            onClick={() => fetchSavedPosts(1)}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && posts.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Bookmark size={28} />
          </div>

          <h2 className="text-xl font-semibold text-slate-900 mt-5">
            No saved posts yet
          </h2>

          <p className="text-slate-500 mt-2">
            Save posts you find interesting, and they will appear here.
          </p>

          <Link
            href="/feed"
            className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition"
          >
            <Users size={17} />
            Explore posts
          </Link>
        </div>
      )}

      {/* Saved posts */}
      {!loading && !error && posts.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">
              Your Collection
            </h2>

            <span className="text-xs text-slate-400">
              {posts.length} {posts.length === 1 ? "post" : "posts"} loaded
            </span>
          </div>

          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUser={user}
              isSaved={true}
              onSavedChange={handleSavedChange}
              onDelete={handleUnsave}
            />
          ))}

          {hasMore && (
            <div className="flex justify-center pt-3">
              <button
                onClick={() => fetchSavedPosts(page + 1)}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition disabled:opacity-50"
              >
                {loadingMore && (
                  <Loader2 size={17} className="animate-spin" />
                )}

                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
