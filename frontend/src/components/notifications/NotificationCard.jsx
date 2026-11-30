"use client";

import Link from "next/link";
import {
  Heart,
  MessageCircle,
  UserPlus,
  Bell,
} from "lucide-react";

const notificationConfig = {
  follow: {
    icon: UserPlus,
    message: "started following you",
  },
  like: {
    icon: Heart,
    message: "liked your post",
  },
  comment: {
    icon: MessageCircle,
    message: "commented on your post",
  },
  message: {
    icon: MessageCircle,
    message: "sent you a message",
  },
};

export default function NotificationCard({
  notification,
  onMarkAsRead,
}) {
  const config =
    notificationConfig[notification.type] || {
      icon: Bell,
      message: "sent you a notification",
    };

  const Icon = config.icon;
  const sender = notification.sender;

  const href = sender?.username
    ? `/profile/${sender.username}`
    : "/feed";

  const createdAt = notification.createdAt
    ? new Date(notification.createdAt).toLocaleString()
    : "";

  const handleClick = () => {
    if (!notification.isRead) {
      onMarkAsRead(notification._id);
    }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={`flex items-start gap-4 rounded-2xl border p-4 transition hover:shadow-md ${
        notification.isRead
          ? "border-gray-200 bg-white"
          : "border-indigo-100 bg-indigo-50"
      }`}
    >
      <div className="relative shrink-0">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-indigo-600">
          {sender?.avatar ? (
            <img
              src={sender.avatar}
              alt={sender.name || "User"}
              className="h-full w-full object-cover"
            />
          ) : (
            <Icon size={22} />
          )}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm text-gray-800">
          <span className="font-semibold">
            {sender?.name || "Someone"}
          </span>{" "}
          {config.message}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          {createdAt}
        </p>
      </div>

      {!notification.isRead && (
        <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600" />
      )}
    </Link>
  );
}