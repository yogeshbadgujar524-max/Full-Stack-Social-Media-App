
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Trash2, X } from "lucide-react";
import {
  deleteStory,
  getUserStories,
  markStoryAsViewed,
} from "@/services/storyService";

const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") || "";

const getMediaUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${API_ORIGIN}${url}`;
};

export default function StoryViewer({
  username,
  isOwner,
  onClose,
  onStoriesChanged,
}) {
  const [stories, setStories] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const viewedStoryIds = useRef(new Set());

  const mediaItems = useMemo(
    () =>
      stories.flatMap((story) =>
        (story.media || []).map((media, mediaIndex) => ({
          ...media,
          storyId: story._id,
          mediaIndex,
          story,
        }))
      ),
    [stories]
  );

  const activeItem = mediaItems[activeIndex];

  useEffect(() => {
    let cancelled = false;

    const loadStories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getUserStories(username);

        if (!cancelled) {
          setStories(response.stories || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load Stories.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadStories();

    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    if (!activeItem?.storyId || isOwner) return;

    if (viewedStoryIds.current.has(activeItem.storyId)) return;

    viewedStoryIds.current.add(activeItem.storyId);

    markStoryAsViewed(activeItem.storyId).catch((err) => {
      console.error("Unable to mark Story as viewed:", err);
      viewedStoryIds.current.delete(activeItem.storyId);
    });
  }, [activeItem, isOwner]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrevious();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const goNext = () => {
    if (activeIndex < mediaItems.length - 1) {
      setActiveIndex((previous) => previous + 1);
    } else {
      onClose();
    }
  };

  const goPrevious = () => {
    setActiveIndex((previous) => Math.max(0, previous - 1));
  };

  const handleDelete = async () => {
    if (!activeItem?.storyId || !isOwner) return;

    try {
      setDeleting(true);
      await deleteStory(activeItem.storyId);

      const updatedStories = stories.filter(
        (story) => story._id !== activeItem.storyId
      );

      setStories(updatedStories);
      setActiveIndex((previous) =>
        Math.min(previous, Math.max(0, updatedStories.reduce(
          (total, story) => total + (story.media?.length || 0), 0
        ) - 1))
      );

      onStoriesChanged?.();

      const remainingMediaCount = updatedStories.reduce(
        (total, story) => total + (story.media?.length || 0),
        0
      );

      if (remainingMediaCount === 0) onClose();
    } catch (err) {
      setError(err.message || "Unable to delete this Story.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black p-2 sm:p-5">
      <div className="relative flex h-[min(90vh,780px)] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-slate-950 text-white shadow-2xl">
        <div className="absolute left-0 right-0 top-0 z-20 flex gap-1 px-3 pt-3">
          {mediaItems.map((item, index) => (
            <div
              key={`${item.storyId}-${item.mediaIndex}`}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
            >
              <div
                className={`h-full rounded-full ${
                  index <= activeIndex ? "bg-white" : "bg-transparent"
                }`}
              />
            </div>
          ))}
        </div>

        <div className="absolute left-0 right-0 top-5 z-20 flex items-center justify-between px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{username}</p>
            <p className="text-xs text-white/70">Story</p>
          </div>

          <div className="flex items-center gap-2">
            {isOwner && activeItem && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                aria-label="Delete Story"
                className="rounded-full bg-black/40 p-2 hover:bg-red-600 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Trash2 size={18} />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Story viewer"
              className="rounded-full bg-black/40 p-2 hover:bg-white/20"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="animate-spin" size={32} />
          </div>
        ) : error && mediaItems.length === 0 ? (
          <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-white/80">
            {error}
          </div>
        ) : activeItem ? (
          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            {activeItem.contentType?.startsWith("video/") ? (
              <video
                key={activeItem.fileId}
                src={getMediaUrl(activeItem.mediaUrl)}
                controls
                autoPlay
                playsInline
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <img
                key={activeItem.fileId}
                src={getMediaUrl(activeItem.mediaUrl)}
                alt="Story"
                className="max-h-full max-w-full object-contain"
              />
            )}

            <button
              type="button"
              onClick={goPrevious}
              disabled={activeIndex === 0}
              aria-label="Previous Story"
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 hover:bg-black/70 disabled:opacity-30"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next Story"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 hover:bg-black/70"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-white/70">
            No active Stories.
          </div>
        )}

        {error && mediaItems.length > 0 && (
          <p className="absolute bottom-3 left-3 right-3 rounded-lg bg-red-600/90 p-2 text-center text-xs">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
