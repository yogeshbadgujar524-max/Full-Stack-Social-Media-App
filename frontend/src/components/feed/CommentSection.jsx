
"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Send, Pencil, Trash2, X, Check } from "lucide-react";

import {
  getComments,
  addComment,
  updateComment,
  deleteComment,
} from "@/services/postService";

export default function CommentSection({
  postId,
  currentUser,
  onCountChange,
}) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");

  // Load comments when this component appears
  useEffect(() => {
    const fetchComments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getComments(postId);

        const result =
          response.comments ||
          response.data?.comments ||
          response.data ||
          [];

        const list = Array.isArray(result) ? result : [];

        setComments(list);

        onCountChange?.(response.pagination?.totalComments ?? list.length);

      } catch (err) {
        setError(err.message || "Unable to load comments.");
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [postId]);

  // Add a comment
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      const response = await addComment(postId, content.trim());

      const newComment =
        response.comment ||
        response.data?.comment ||
        response.data;

      setContent("");

      // Use the returned comment when available.
      if (newComment?._id) {
        setComments((previous) => [...previous, newComment]);
        onCountChange?.(comments.length + 1);
      } else {
        // Reload if the API response doesn't include the new comment.
        const refreshed = await getComments(postId);
        const result =
          refreshed.comments ||
          refreshed.data?.comments ||
          refreshed.data ||
          [];

        const list = Array.isArray(result) ? result : [];
        setComments(list);
        onCountChange?.(list.length);
      }
    } catch (err) {
      setError(err.message || "Unable to add comment.");
    } finally {
      setSubmitting(false);
    }
  };

  // Start editing
  const startEditing = (comment) => {
    setEditingId(comment._id);
    setEditContent(comment.content || "");
  };

  // Save edited comment
  const handleUpdate = async (commentId) => {
    if (!editContent.trim()) return;

    try {
      setError("");

      const response = await updateComment(
        commentId,
        editContent.trim()
      );

      const updatedComment =
        response.comment ||
        response.data?.comment ||
        response.data;

      setComments((previous) =>
        previous.map((comment) =>
          comment._id === commentId
            ? {
              ...comment,
              content: updatedComment?.content || editContent.trim(),
            }
            : comment
        )
      );

      setEditingId(null);
      setEditContent("");
    } catch (err) {
      setError(err.message || "Unable to update comment.");
    }
  };

  // Delete comment
  const handleDelete = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteComment(commentId);

      setComments((previous) => {
        const updated = previous.filter(
          (comment) => comment._id !== commentId
        );

        onCountChange?.(updated.length);
        return updated;
      });
    } catch (err) {
      setError(err.message || "Unable to delete comment.");
    }
  };

  return (
    <div className="border-t border-slate-100 mt-4 pt-4">

      <div className="flex items-center gap-2 mb-4 text-slate-700">
        <MessageCircle size={18} />
        <h3 className="font-semibold text-sm">Comments</h3>
        <span className="text-xs text-slate-400">
          ({comments.length})
        </span>
      </div>

      {/* Add comment form */}
      <form onSubmit={handleSubmit} className="flex gap-3 mb-5">
        <div className="w-9 h-9 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
          {currentUser?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="flex-1 relative">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment..."
            maxLength={1000}
            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
          />

          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-600 disabled:text-slate-300"
            aria-label="Send comment"
          >
            <Send size={18} />
          </button>
        </div>
      </form>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3 mb-3">
          {error}
        </p>
      )}

      {/* Comments list */}
      {loading ? (
        <p className="text-sm text-slate-400 py-3">
          Loading comments...
        </p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-slate-400 py-3">
          No comments yet. Start the conversation!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => {
            const author = comment.author || {};
            const isOwner =
              String(author._id || author) === String(currentUser?._id);

            return (
              <div key={comment._id} className="flex gap-3">
                <div className="w-9 h-9 shrink-0 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold">
                  {author.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="bg-slate-50 rounded-xl px-4 py-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {author.name || "Community Member"}
                        </p>
                        <p className="text-xs text-slate-400">
                          @{author.username || "user"}
                        </p>
                      </div>

                      {isOwner && editingId !== comment._id && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditing(comment)}
                            className="text-slate-400 hover:text-indigo-600"
                            aria-label="Edit comment"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => handleDelete(comment._id)}
                            className="text-slate-400 hover:text-red-600"
                            aria-label="Delete comment"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </div>

                    {editingId === comment._id ? (
                      <div className="mt-3">
                        <input
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          maxLength={1000}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-400"
                        />

                        <div className="flex gap-3 mt-2">
                          <button
                            onClick={() => handleUpdate(comment._id)}
                            className="flex items-center gap-1 text-xs text-green-600 font-semibold"
                          >
                            <Check size={14} />
                            Save
                          </button>

                          <button
                            onClick={() => setEditingId(null)}
                            className="flex items-center gap-1 text-xs text-slate-500"
                          >
                            <X size={14} />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap break-words">
                        {comment.content}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
