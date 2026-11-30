
"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";

const getRelativeTime = (date) => {
  if (!date) return "";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 1000)
  );

  if (seconds < 60) return "Now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h`;

  const days = Math.floor(hours / 24);

  if (days === 1) return "Yesterday";

  if (days < 7) return `${days}d`;

  return new Date(date).toLocaleDateString();
};

export default function ConversationCard({
  conversation,
  currentUserId,
  isActive = false,
}) {
  const participants = conversation.participants || [];

  const otherUser = participants.find((participant) => {
    const participantId =
      typeof participant === "string"
        ? participant
        : participant?._id || participant?.id;

    return String(participantId) !== String(currentUserId);
  });

  const latestMessage =
    conversation.latestMessage ||
    conversation.lastMessage ||
    null;

  const messageText =
    typeof latestMessage === "string"
      ? latestMessage
      : latestMessage?.content || "Start a conversation";

  const unreadCount = Number(conversation.unreadCount) || 0;
  const hasUnread = unreadCount > 0;

  const messageTime =
    typeof latestMessage === "object"
      ? getRelativeTime(latestMessage?.createdAt)
      : "";

  return (
    <Link
      href={`/messages/${conversation._id}`}

      className={`flex items-center gap-3 rounded-2xl border p-3 transition ${isActive
          ? "border-indigo-200 bg-indigo-50"
          : hasUnread
            ? "border-green-200 bg-green-50/40 hover:bg-green-50"
            : "border-transparent bg-white hover:border-gray-200 hover:bg-gray-50"
        }`}

    >
      {/* User avatar */}
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-indigo-600">
        {otherUser?.avatar ? (
          <img
            src={otherUser.avatar}
            alt={otherUser.name || "User"}
            className="h-full w-full object-cover"
          />
        ) : (
          <UserRound size={23} />
        )}

        {otherUser?.isOnline && (
          <span className="absolute bottom-1 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
        )}
      </div>

      {/* Conversation information */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3
            className={`truncate ${hasUnread
                ? "font-bold text-gray-900"
                : "font-semibold text-gray-900"
              }`}
          >
            {otherUser?.name || "Unknown user"}
          </h3>

          {messageTime && (
            <span
              className={`shrink-0 text-xs ${hasUnread
                  ? "font-semibold text-green-600"
                  : "text-gray-400"
                }`}
            >
              {messageTime}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <p
            className={`truncate text-sm ${hasUnread
                ? "font-medium text-gray-800"
                : "text-gray-500"
              }`}
          >
            {messageText}
          </p>

          {hasUnread && (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-green-500 px-1.5 text-xs font-bold text-white">
              {unreadCount}
            </span>
          )}
        </div>

        {otherUser?.username && (
          <p className="mt-1 truncate text-xs text-gray-400">
            @{otherUser.username}
          </p>
        )}
      </div>
    </Link>
  );
}
