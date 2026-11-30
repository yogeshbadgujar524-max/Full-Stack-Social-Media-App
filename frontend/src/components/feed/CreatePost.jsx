
"use client";

import { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  Video,
  X,
  Send,
  Loader2,
} from "lucide-react";

import { apiRequest } from "@/services/api";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 100 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export default function CreatePost({ user, onPostCreated }) {
  const [content, setContent] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const previewUrlsRef = useRef(new Set());

  // Release temporary preview URLs when the component unmounts.
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      previewUrlsRef.current.clear();
    };
  }, []);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files || []);

    setError("");

    const remainingSlots = MAX_FILES - selectedFiles.length;

    if (files.length > remainingSlots) {
      setError(`You can upload a maximum of ${MAX_FILES} files.`);
    }

    const acceptedFiles = [];

    for (const file of files.slice(0, remainingSlots)) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          `${file.name} is not a supported image or video format.`
        );
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 100 MB file limit.`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);

      previewUrlsRef.current.add(previewUrl);

      acceptedFiles.push({
        id: `${file.name}-${file.lastModified}-${previewUrl}`,
        file,
        previewUrl,
        type: file.type.startsWith("image/") ? "image" : "video",
      });
    }

    setSelectedFiles((previous) => [
      ...previous,
      ...acceptedFiles,
    ]);

    // Allow selecting the same file again later.
    event.target.value = "";
  };

  const removeFile = (fileId) => {
    setSelectedFiles((previous) => {
      const fileToRemove = previous.find(
        (item) => item.id === fileId
      );

      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.previewUrl);
        previewUrlsRef.current.delete(fileToRemove.previewUrl);
      }

      return previous.filter((item) => item.id !== fileId);
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!content.trim() && selectedFiles.length === 0) {
      setError("Please write something or select media.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("content", content.trim());

      selectedFiles.forEach((item) => {
        formData.append("media", item.file);
      });

      const response = await apiRequest("/posts", {
        method: "POST",
        body: formData,
      });

      const newPost =
        response.post ||
        response.data?.post;

      setContent("");
      setSelectedFiles([]);

      onPostCreated?.(newPost);

    } catch (err) {
      setError(err.message || "Unable to create post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="flex-1">
          <p className="font-semibold text-slate-800">
            {user?.name || "Create a post"}
          </p>

          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="What's happening in your community?"
            maxLength={2000}
            rows={3}
            className="w-full mt-3 resize-none outline-none text-slate-700 placeholder:text-slate-400"
          />
        </div>
      </div>

      {selectedFiles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
          {selectedFiles.map((item) => (
            <div
              key={item.id}
              className="relative group aspect-square rounded-xl overflow-hidden bg-slate-100"
            >
              {item.type === "image" ? (
                <img
                  src={item.previewUrl}
                  alt="Selected media preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <video
                  src={item.previewUrl}
                  controls
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}

              <button
                type="button"
                onClick={() => removeFile(item.id)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-red-600 transition"
                aria-label="Remove media"
              >
                <X size={16} />
              </button>

              <span className="absolute bottom-2 left-2 text-xs bg-black/60 text-white px-2 py-1 rounded-md">
                {item.type === "image" ? "Image" : "Video"}
              </span>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 mt-3">
          {error}
        </p>
      )}

      <div className="border-t border-slate-100 mt-4 pt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES.join(",")}
            multiple
            hidden
            onChange={handleFileSelect}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={selectedFiles.length >= MAX_FILES || loading}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 disabled:opacity-40"
          >
            <ImagePlus size={19} />
            Add media
          </button>

          <span className="text-xs text-slate-400">
            {selectedFiles.length}/{MAX_FILES}
          </span>
        </div>

        <button
          type="submit"
          disabled={
            loading ||
            (!content.trim() && selectedFiles.length === 0)
          }
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Publishing...
            </>
          ) : (
            <>
              <Send size={17} />
              Post
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-slate-400 mt-3">
        Up to 5 images or videos. Maximum 100 MB per file.
      </p>
    </form>
  );
}
