
"use client";

import { useEffect, useState } from "react";
import { UserPlus, UserCheck } from "lucide-react";
import {
  followUser,
  unfollowUser,
} from "@/services/userService";

export default function FollowButton({
  userId,
  initialFollowing = false,
  onFollowChange,
}) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsFollowing(initialFollowing);
  }, [initialFollowing]);

  const handleFollow = async () => {
    if (loading || !userId) return;

    const previousState = isFollowing;
    const nextState = !previousState;

    // Update the button immediately.
    setIsFollowing(nextState);
    setLoading(true);
    setError("");

    try {
      if (nextState) {
        await followUser(userId);
      } else {
        await unfollowUser(userId);
      }

      onFollowChange?.(nextState);
    } catch (err) {
      // Restore the button if the request fails.
      setIsFollowing(previousState);
      setError(err.message || "Unable to update follow status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleFollow}
        disabled={loading || !userId}
        className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50 ${
          isFollowing
            ? "border border-slate-200 bg-white text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
            : "bg-indigo-600 text-white hover:bg-indigo-700"
        }`}
      >
        {isFollowing ? (
          <UserCheck size={17} />
        ) : (
          <UserPlus size={17} />
        )}

        {loading
          ? "Please wait..."
          : isFollowing
            ? "Following"
            : "Follow"}
      </button>

      {error && (
        <p className="text-xs text-red-600 mt-2">{error}</p>
      )}
    </div>
  );
}
