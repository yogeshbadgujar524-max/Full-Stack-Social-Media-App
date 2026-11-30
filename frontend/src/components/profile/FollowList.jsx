
"use client";

import Link from "next/link";
import { Users, UserRound } from "lucide-react";
import FollowButton from "@/components/profile/FollowButton";

const getAvatar = (user) =>
  user.avatar ||
  `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(
    user.username || user._id
  )}`;

export default function FollowList({
  users = [],
  currentUser,
  emptyMessage = "No users found.",
}) {
  if (!users.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
        <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500">
          <Users size={28} />
        </div>

        <h3 className="mt-4 text-lg font-semibold text-slate-800">
          Nothing to show yet
        </h3>

        <p className="text-sm text-slate-500 mt-2">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm divide-y divide-slate-100 overflow-hidden">
      {users.map((person) => {
        const isCurrentUser =
          String(person._id) === String(currentUser?._id);

        return (
          <div
            key={person._id}
            className="flex items-center justify-between gap-3 p-4 sm:p-5 hover:bg-slate-50 transition-colors"
          >
            <Link
              href={`/profile/${encodeURIComponent(person.username)}`}
              className="flex items-center gap-3 min-w-0 flex-1"
            >
              <img
                src={getAvatar(person)}
                alt={`${person.name}'s avatar`}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0"
              />

              <div className="min-w-0">
                <h3 className="font-semibold text-slate-900 truncate hover:text-indigo-600 transition-colors">
                  {person.name}
                </h3>

                <p className="text-sm text-slate-500 truncate">
                  @{person.username}
                </p>
              </div>
            </Link>

            {!isCurrentUser && (
              <div className="shrink-0">
                <FollowButton
                  userId={person._id}
                  initialFollowing={person.isFollowing}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
