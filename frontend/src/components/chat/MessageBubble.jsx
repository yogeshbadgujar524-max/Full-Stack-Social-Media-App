
"use client";

import { useState } from "react";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  FileText,
  Download,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function MessageBubble({
  message,
  isOwnMessage,
  isSeen = false,
  onEdit,
  onDelete,
}) {
  const [showActions, setShowActions] = useState(false);

  const createdAt = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  // Generate URL for an uploaded attachment
  const getAttachmentUrl = (attachment) =>
    `${API_URL}/media/chat/${attachment.fileId}`;

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return "";

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      className={`group flex ${
        isOwnMessage ? "justify-end" : "justify-start"
      }`}
    >
      <div className="relative max-w-[85%] min-w-0 sm:max-w-[70%]">

        <div
          className={`rounded-2xl px-4 py-3 shadow-sm ${
            isOwnMessage
              ? "rounded-br-md bg-indigo-600 text-white"
              : "rounded-bl-md border border-gray-200 bg-white text-gray-800"
          }`}
        >
          {/* Image, video and document attachments */}
          {message.attachments?.length > 0 && (
            <div className="mb-2 space-y-3">
              {message.attachments.map((attachment, index) => {
                const fileUrl = getAttachmentUrl(attachment);

                return (
                  <div key={attachment.fileId || index}>

                    {/* Image */}
                    {attachment.type === "image" && (
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={fileUrl}
                          alt={attachment.filename || "Chat image"}
                          className="max-h-72 w-full rounded-xl object-contain"
                          loading="lazy"
                        />
                      </a>
                    )}

                    {/* Video */}
                    {attachment.type === "video" && (
                      <video
                        src={fileUrl}
                        controls
                        preload="metadata"
                        className="max-h-72 w-full rounded-xl"
                      />
                    )}

                    {/* Other files */}
                    {attachment.type === "file" && (
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`flex items-center gap-3 rounded-xl border p-3 ${
                          isOwnMessage
                            ? "border-indigo-400 bg-indigo-500"
                            : "border-gray-200 bg-gray-50"
                        }`}
                      >
                        <div className="rounded-lg bg-white p-2 text-indigo-600">
                          <FileText size={22} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {attachment.filename || "Attachment"}
                          </p>

                          <p className="text-xs opacity-70">
                            {formatFileSize(attachment.size)}
                          </p>
                        </div>

                        <Download size={17} />
                      </a>
                    )}

                  </div>
                );
              })}
            </div>
          )}

          {/* Message text */}
          {message.content && (
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {message.content}
            </p>
          )}

          {/* Message time */}
          <div
            className={`mt-2 flex items-center justify-end gap-2 text-[10px] ${
              isOwnMessage ? "text-indigo-100" : "text-gray-400"
            }`}
          >
            {message.isEdited && <span>Edited</span>}
            <span>{createdAt}</span>
          </div>
        </div>

        {/* Seen indicator */}
        {isOwnMessage && isSeen && (
          <p className="mt-1 pr-1 text-right text-[10px] font-medium text-indigo-600">
            Seen
          </p>
        )}

        {/* Message actions */}
        {isOwnMessage && (
          <div className="absolute -top-3 right-0 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
            <button
              onClick={() => setShowActions((previous) => !previous)}
              className="rounded-full border border-gray-200 bg-white p-1.5 text-gray-500 shadow-sm hover:bg-gray-50"
              aria-label="Message actions"
            >
              <MoreHorizontal size={16} />
            </button>

            {showActions && (
              <div className="absolute right-0 top-8 z-10 w-32 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg">
                <button
                  onClick={() => {
                    setShowActions(false);
                    onEdit(message);
                  }}
                  disabled={!message.content}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                <button
                  onClick={() => {
                    setShowActions(false);
                    onDelete(message._id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
