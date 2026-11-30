
"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Users,
  Loader2,
  Compass,
  RefreshCw,
} from "lucide-react";

import { searchUsers } from "@/services/userService";
import { getRandomPosts } from "@/services/postService";

import UserResultCard from "@/components/profile/UserResultCard";
import PostCard from "@/components/feed/PostCard";

import { useAuth } from "@/context/AuthContext";

export default function SearchPage() {
  const { user } = useAuth();

  // User search states
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Random posts states
  const [randomPosts, setRandomPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState("");

  // Fetch random community posts
  const fetchRandomPosts = async () => {
    try {
      setPostsLoading(true);
      setPostsError("");

      const response = await getRandomPosts(6);

      const results =
        response.posts ||
        response.data ||
        [];

      setRandomPosts(Array.isArray(results) ? results : []);
    } catch (err) {
      setPostsError(
        err.message || "Unable to load community posts."
      );
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    fetchRandomPosts();
  }, []);

  // Existing user search functionality
  useEffect(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setUsers([]);
      setLoading(false);
      setError("");
      return;
    }

    let isActive = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await searchUsers(trimmedQuery);

        if (!isActive) return;

        const results =
          response.users ||
          response.data ||
          [];

        setUsers(Array.isArray(results) ? results : []);
      } catch (err) {
        if (isActive) {
          setError(err.message || "Unable to search users.");
          setUsers([]);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleDeletePost = (postId) => {
    setRandomPosts((previous) =>
      previous.filter(
        (post) => String(post._id) !== String(postId)
      )
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">

      {/* Discover People Header */}
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <Users size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Discover People
            </h1>
            <p className="text-sm text-gray-500">
              Find people and grow your community.
            </p>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-6">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or username..."
          className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-12 pr-12 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
        />

        {loading && (
          <Loader2
            size={20}
            className="absolute right-4 top-1/2 animate-spin text-indigo-600"
          />
        )}
      </div>

      {/* User Search Results */}
      <div className="space-y-3">

        {!query.trim() && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
            <Users
              size={36}
              className="mx-auto mb-3 text-gray-400"
            />

            <h2 className="font-semibold text-gray-800">
              Find your community
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter a name or username to discover people.
            </p>
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {!loading &&
          !error &&
          query.trim() &&
          users.length === 0 && (
            <div className="rounded-2xl bg-gray-50 px-6 py-12 text-center">
              <Users
                size={36}
                className="mx-auto mb-3 text-gray-400"
              />

              <h2 className="font-semibold text-gray-800">
                No users found
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Try another name or username.
              </p>
            </div>
          )}

        {users.map((resultUser) => (
          <UserResultCard
            key={resultUser._id || resultUser.id}
            user={resultUser}
            currentUserId={user?._id || user?.id}
          />
        ))}
      </div>

      {/* Community Posts Section */}

      { !query &&
      <section className="mt-12">

        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
              <Compass size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Community Posts
              </h2>

              <p className="text-sm text-gray-500">
                Discover what's happening in your community.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchRandomPosts}
            disabled={postsLoading}
            className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            title="Discover more posts"
          >
            <RefreshCw
              size={18}
              className={postsLoading ? "animate-spin" : ""}
            />
          </button>
        </div>

        {/* Loading */}
        {postsLoading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white py-12">
            <Loader2
              size={30}
              className="animate-spin text-indigo-600"
            />

            <p className="mt-3 text-sm text-gray-500">
              Discovering community posts...
            </p>
          </div>
        )}

        {/* Error */}
        {!postsLoading && postsError && (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center">
            <p className="text-sm text-red-600">
              {postsError}
            </p>

            <button
              onClick={fetchRandomPosts}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!postsLoading &&
          !postsError &&
          randomPosts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
              <Compass
                size={36}
                className="mx-auto mb-3 text-gray-400"
              />

              <h3 className="font-semibold text-gray-800">
                No community posts yet
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Be the first to share something with your community.
              </p>
            </div>
          )}

        {/* Posts */}
        {!postsLoading && !postsError && (
          <div className="space-y-6">
            {randomPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUser={user}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        )}

      </section>
}
    </div>
  );
}
