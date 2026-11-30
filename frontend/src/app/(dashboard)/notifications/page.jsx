"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";

import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "@/services/notificationService";

import NotificationCard from "@/components/notifications/NotificationCard";
import { useSocket } from "@/context/SocketContext";

export default function NotificationsPage() {

  const { socket, connected } = useSocket();


  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [notificationResponse, countResponse] =
        await Promise.all([
          getNotifications(),
          getUnreadCount(),
        ]);

      const notificationList =
        notificationResponse.notifications ||
        notificationResponse.data ||
        [];

      const count =
        countResponse.unreadCount ??
        countResponse.count ??
        countResponse.data?.unreadCount ??
        0;

      setNotifications(
        Array.isArray(notificationList)
          ? notificationList
          : []
      );

      setUnreadCount(Number(count) || 0);
    } catch (err) {
      setError(
        err.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = () => {
      console.log("New notification received!");

      // Reload the latest notifications from the backend.
      fetchNotifications();
    };

    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, [socket, fetchNotifications]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );
    } catch (err) {
      console.error("Mark notification as read:", err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setUpdating(true);

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(
        err.message || "Unable to update notifications."
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
            <Bell size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Notifications
            </h1>

            <p className="text-sm text-gray-500">
              Stay updated with your community.
            </p>
          </div>
        </div>

        <button
          onClick={fetchNotifications}
          disabled={loading}
          className="rounded-xl border border-gray-200 p-3 text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
          aria-label="Refresh notifications"
        >
          <RefreshCw
            size={19}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4">
        <div>
          <p className="font-semibold text-gray-900">
            Your activity
          </p>

          <p className="text-sm text-gray-500">
            {unreadCount} unread notification
            {unreadCount === 1 ? "" : "s"}
          </p>
        </div>

        <button
          onClick={handleMarkAllAsRead}
          disabled={updating || unreadCount === 0}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updating ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <CheckCheck size={17} />
          )}

          Mark all as read
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2
            size={30}
            className="animate-spin text-indigo-600"
          />
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
          <Bell
            size={38}
            className="mx-auto mb-3 text-gray-400"
          />

          <h2 className="font-semibold text-gray-800">
            No notifications yet
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            When someone interacts with you, it will appear here.
          </p>
        </div>


      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <NotificationCard
              key={notification._id}
              notification={notification}
              onMarkAsRead={handleMarkAsRead}
            />
          ))}

          <div className="mt-2 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${connected ? "bg-green-500" : "bg-gray-400"
                }`}
            />

            <span className="text-xs text-gray-500">
              {connected ? "Live updates connected" : "Connecting to live updates..."}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}