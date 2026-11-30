
"use client";

import { useEffect, useRef, useState } from "react";
import {
  X,
  Save,
  RefreshCw,
  UserRound,
  ImagePlus,
} from "lucide-react";

import { uploadMyAvatar } from "@/services/userService";

const getDiceBearAvatar = (seed) => {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
};

export default function EditProfile({
  profile,
  onSave,
  onClose,
  saving,
}) {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    bio: "",
    avatar: "",
  });

  const [avatarLoading, setAvatarLoading] = useState(false);

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef(null);


  useEffect(() => {
    const username = profile?.username || "community-member";

    setFormData({
      name: profile?.name || "",
      username,
      bio: profile?.bio || "",
      avatar: profile?.avatar || getDiceBearAvatar(username),
    });
  }, [profile]);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };


  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // Generate a different random DiceBear avatar.
  const handleGenerateAvatar = () => {
    const randomSeed = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setAvatarFile(null);
    setUploadError("");
    setAvatarLoading(true);

    setFormData((previous) => ({
      ...previous,
      avatar: getDiceBearAvatar(randomSeed),
    }));
  };



  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image size must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    // Release the previous temporary preview
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);

    previewUrlRef.current = previewUrl;

    setAvatarFile(file);
    setUploadError("");

    setFormData((previous) => ({
      ...previous,
      avatar: previewUrl,
    }));

    setAvatarLoading(true);

    // Allow selecting the same file again
    e.target.value = "";
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setUploadError("");

      let avatar = formData.avatar;

      // Upload selected gallery image first
      if (avatarFile) {
        setAvatarUploading(true);

        const response = await uploadMyAvatar(avatarFile);

        const updatedUser =
          response.user ||
          response.data?.user ||
          response.data;

        if (!updatedUser?.avatar) {
          throw new Error("Avatar upload did not return an image URL.");
        }

        avatar = updatedUser.avatar;
      }

      // Continue with the existing profile update
      await onSave({
        ...formData,
        avatar,
      });

    } catch (error) {
      setUploadError(
        error.message || "Unable to upload profile picture."
      );
    } finally {
      setAvatarUploading(false);
    }
  };


  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Edit Profile
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Customize your community profile.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Avatar Generator */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">

            <div className="flex flex-col items-center gap-3">

              <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-indigo-100 shadow-md">
                {formData.avatar && (
                  <img
                    src={formData.avatar}
                    alt="Profile avatar preview"
                    className="h-full w-full object-cover"
                    onLoad={() => setAvatarLoading(false)}
                    onError={() => setAvatarLoading(false)}
                  />
                )}

                {avatarLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                    <RefreshCw className="animate-spin text-indigo-600" />
                  </div>
                )}
              </div>

              <div className="text-center">
                <h3 className="font-semibold text-slate-800">
                  Your Profile Avatar
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Generate a unique avatar for your profile.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateAvatar}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <RefreshCw size={16} />
                Generate Random Avatar
              </button>


              {/* Hidden image input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarFileChange}
                className="hidden"
              />

              {/* Choose from Gallery */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading || saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-50"
              >
                <ImagePlus size={17} />
                Choose from Gallery
              </button>

              {avatarFile && (
                <p className="text-center text-xs text-green-600">
                  Selected: {avatarFile.name}
                </p>
              )}

              {uploadError && (
                <p className="text-center text-xs text-red-600">
                  {uploadError}
                </p>
              )}


              <p className="text-center text-xs text-slate-400">
                Powered by DiceBear
              </p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Full name
            </label>

            <div className="relative">
              <UserRound
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={50}
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Username
            </label>

            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              minLength={3}
              maxLength={20}
              pattern="[a-zA-Z0-9_]+"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />

            <p className="mt-1 text-xs text-slate-400">
              Letters, numbers and underscores only.
            </p>
          </div>

          {/* Bio */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Bio
            </label>

            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={4}
              maxLength={250}
              placeholder="Tell people something about yourself..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.bio.length}/250
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 border-t border-slate-100 pt-5">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-xl border border-slate-200 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || avatarUploading || !formData.avatar}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : avatarUploading ? "Uploading..." : "Save Changes"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}
