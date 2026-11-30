
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import {
  getUserFollowers,
  getUserFollowing,
} from "@/services/userService";

import FollowList from "@/components/profile/FollowList";

export default function FollowListPage({ type }) {
  const params = useParams();
  const username = params.username;

  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isFollowers = type === "followers";

  useEffect(() => {
    if (!username) return;

    let active = true;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = isFollowers
          ? await getUserFollowers(username)
          : await getUserFollowing(username);

        const fetchedUsers =
          response?.users ||
          response?.data?.users ||
          [];

        if (active) {
          setUsers(Array.isArray(fetchedUsers) ? fetchedUsers : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load users.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      active = false;
    };
  }, [username, isFollowers]);

  const title = isFollowers ? "Followers" : "Following";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-8">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-4 mb-7">
          <Link
            href={`/profile/${encodeURIComponent(username || "")}`}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
          >
            <ArrowLeft size={20} />
          </Link>

          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              {title}
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              @{username}
            </p>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-sm">
            {error}
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-slate-500">
              {users.length} {users.length === 1 ? "user" : "users"}
            </div>

            <FollowList
              users={users}
              currentUser={currentUser}
              emptyMessage={
                isFollowers
                  ? "This user doesn't have any followers yet."
                  : "This user isn't following anyone yet."
              }
            />
          </>
        )}
      </div>
    </main>
  );
}
