
"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Trash2,
  X,
} from "lucide-react";

import {
  deleteHighlight,
  getHighlightImageUrl,
} from "@/services/highlightService";

export default function HighlightViewer({
  highlight,
  isOwner,
  onClose,
  onDeleted,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const images = highlight?.images || [];
  const currentImage = images[currentIndex];

  const goPrevious = () => {
    setCurrentIndex((index) =>
      index === 0 ? images.length - 1 : index - 1
    );
  };

  const goNext = () => {
    setCurrentIndex((index) =>
      index === images.length - 1 ? 0 : index + 1
    );
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") goPrevious();
      if (event.key === "ArrowRight") goNext();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, images.length]);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Delete this Highlight and all its images?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await deleteHighlight(highlight._id);

      onDeleted();
    } catch (err) {
      setError(err.message || "Unable to delete Highlight.");
      setDeleting(false);
    }
  };

  if (!currentImage) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 p-3"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full w-full max-w-5xl flex-col items-center justify-center">
        {/* Progress indicators */}
        <div className="absolute left-0 right-0 top-3 z-10 flex gap-1 px-2">
          {images.map((image, index) => (
            <div
              key={image.fileId}
              className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
            >
              <div
                className={`h-full rounded-full ${
                  index <= currentIndex ? "bg-white" : "bg-transparent"
                }`}
              />
            </div>
          ))}
        </div>

        {/* Top actions */}
        <div className="absolute left-2 right-2 top-8 z-10 flex items-center justify-between">
          <p className="text-sm font-medium text-white">
            {new Date(highlight.createdAt).toLocaleDateString()}
          </p>

          <div className="flex items-center gap-2">
            {isOwner && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full bg-white/15 p-2 text-white transition hover:bg-red-600 disabled:opacity-50"
                aria-label="Delete Highlight"
              >
                {deleting ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Trash2 size={20} />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
              aria-label="Close viewer"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Main image */}
        <div className="flex h-full w-full items-center justify-center py-20">
          <img
            src={getHighlightImageUrl(currentImage.mediaUrl)}
            alt={`Highlight image ${currentIndex + 1}`}
            crossOrigin="use-credentials"
            className="max-h-full max-w-full rounded-lg object-contain"
          />
        </div>

        {/* Navigation */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrevious}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white transition hover:bg-white/30 sm:left-4"
              aria-label="Previous image"
            >
              <ChevronLeft size={28} />
            </button>

            <button
              type="button"
              onClick={goNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white transition hover:bg-white/30 sm:right-4"
              aria-label="Next image"
            >
              <ChevronRight size={28} />
            </button>
          </>
        )}

        {error && (
          <p className="absolute bottom-5 rounded-lg bg-red-600 px-4 py-2 text-sm text-white">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
