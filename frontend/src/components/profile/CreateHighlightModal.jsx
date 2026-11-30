
"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Plus, X } from "lucide-react";
import { createHighlight } from "@/services/highlightService";

const MAX_FILES = 10;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export default function CreateHighlightModal({
  onClose,
  onCreated,
}) {
  const fileInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Create preview URLs and clean them up when files change.
  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  // Close the modal with Escape.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, loading]);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");

    if (selectedFiles.length === 0) return;

    if (selectedFiles.length > MAX_FILES) {
      setError(`You can select a maximum of ${MAX_FILES} images.`);
      event.target.value = "";
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) => !allowedTypes.includes(file.type)
    );

    if (invalidFile) {
      setError("Only JPG, PNG, WEBP, and GIF images are allowed.");
      event.target.value = "";
      return;
    }

    const oversizedFile = selectedFiles.find(
      (file) => file.size > MAX_FILE_SIZE
    );

    if (oversizedFile) {
      setError("Each image must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }

    setFiles(selectedFiles);
  };

  const removeImage = (index) => {
    setFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  };

  const handlePublish = async () => {
    if (files.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await createHighlight(files);

      onCreated();
    } catch (err) {
      setError(err.message || "Unable to publish Highlights.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Create Highlights
            </h2>
            <p className="text-sm text-slate-500">
              Select up to 10 images for your profile.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50"
          >
            <ImagePlus size={32} className="mb-2 text-indigo-500" />
            <span className="font-medium">Choose images</span>
            <span className="mt-1 text-xs text-slate-500">
              JPG, PNG, WEBP or GIF · Maximum 10 MB each
            </span>
          </button>

          {previews.length > 0 && (
            <div className="mt-5">
              <p className="mb-3 text-sm font-medium text-slate-700">
                Selected images ({files.length}/{MAX_FILES})
              </p>

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {previews.map((preview, index) => (
                  <div
                    key={`${files[index].name}-${index}`}
                    className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100"
                  >
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      disabled={loading}
                      aria-label="Remove image"
                      className="absolute right-1 top-1 rounded-full bg-black/70 p-1.5 text-white opacity-100 transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={loading || files.length === 0}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Publish
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
