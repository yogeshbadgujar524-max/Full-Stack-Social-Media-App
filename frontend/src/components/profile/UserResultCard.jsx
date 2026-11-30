"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import FollowButton from "./FollowButton";

export default function UserResultCard({
  user,
  currentUserId,
}) {
  const userId = user._id || user.id;
  const isOwnProfile =
    String(userId) === String(currentUserId);

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <Link
        href={`/profile/${user.username}`}
        className="flex min-w-0 items-center gap-3"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-indigo-600">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound size={24} />
          )}
        </div>

        <div className="min-w-0">
          <h3 className="truncate font-semibold text-gray-900">
            {user.name}
          </h3>

          <p className="truncate text-sm text-gray-500">
            @{user.username}
          </p>

          {user.bio && (
            <p className="mt-1 line-clamp-1 text-sm text-gray-600">
              {user.bio}
            </p>
          )}
        </div>
      </Link>

      {!isOwnProfile && (
        <div className="shrink-0">
          <FollowButton
            userId={userId}
            initialFollowing={Boolean(user.isFollowing)}
          />
        </div>
      )}
    </div>
  );
}