
"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Plus, X, Video } from "lucide-react";
import { createStory } from "@/services/storyService";

const MAX_FILES = 10;
const MAX_FILE_SIZE = 100 * 1024 * 1024;

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export default function StoryUploadModal({ onClose, onCreated }) {
  const fileInputRef = useRef(null);

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, loading]);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");

    if (!selectedFiles.length) return;

    if (files.length + selectedFiles.length > MAX_FILES) {
      setError(`You can upload a maximum of ${MAX_FILES} files.`);
      event.target.value = "";
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) => !allowedTypes.includes(file.type)
    );

    if (invalidFile) {
      setError("Unsupported file. Select JPG, PNG, WEBP, GIF, MP4, WEBM or MOV.");
      event.target.value = "";
      return;
    }

    const oversizedFile = selectedFiles.find(
      (file) => file.size > MAX_FILE_SIZE
    );

    if (oversizedFile) {
      setError("Each Story file must be 100 MB or smaller.");
      event.target.value = "";
      return;
    }

    setFiles((previous) => [...previous, ...selectedFiles]);
    event.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  };

  const handlePublish = async () => {
    if (!files.length) {
      setError("Please select at least one image or video.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await createStory(files);
      onCreated();
    } catch (err) {
      setError(err.message || "Unable to upload your Story.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4"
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
              Create Story
            </h2>
            <p className="text-sm text-slate-500">
              Share photos and videos for 24 hours.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading || files.length >= MAX_FILES}
            className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-4 py-8 text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-50"
          >
            <ImagePlus size={32} className="mb-2 text-indigo-500" />
            <span className="font-medium">Choose photos or videos</span>
            <span className="mt-1 text-center text-xs text-slate-500">
              JPG, PNG, WEBP, GIF, MP4, WEBM or MOV · Up to 10 files · 100 MB each
            </span>
          </button>

          {previews.length > 0 && (
            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-700">
                  Selected media
                </p>
                <span className="text-xs text-slate-500">
                  {files.length}/{MAX_FILES}
                </span>
              </div>

              <div className="grid max-h-64 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
                {previews.map((preview, index) => {
                  const isVideo = files[index].type.startsWith("video/");

                  return (
                    <div
                      key={`${files[index].name}-${index}`}
                      className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100"
                    >
                      {isVideo ? (
                        <>
                          <video
                            src={preview}
                            className="h-full w-full object-cover"
                            muted
                          />
                          <div className="absolute bottom-2 left-2 rounded-full bg-black/60 p-1.5 text-white">
                            <Video size={14} />
                          </div>
                        </>
                      ) : (
                        <img
                          src={preview}
                          alt={`Story preview ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        disabled={loading}
                        aria-label="Remove media"
                        className="absolute right-1 top-1 rounded-full bg-black/70 p-1.5 text-white transition hover:bg-red-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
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
                  Uploading...
                </>
              ) : (
                <>
                  <Plus size={16} />
                  Share Story
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
