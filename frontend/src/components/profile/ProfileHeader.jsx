
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import {
  CalendarDays,
  Grid3X3,
  ImagePlus,
  MapPin,
  Pencil,
  Settings,
  Users,
  X,
  Bookmark,
  Plus,
} from "lucide-react";

import FollowButton from "@/components/profile/FollowButton";
import MessageButton from "./MessageButton";

import Highlights from "@/components/profile/Highlights";
import CreateHighlightModal from "@/components/profile/CreateHighlightModal";
import HighlightViewer from "@/components/profile/HighlightViewer";

import StoryUploadModal from "@/components/profile/StoryUploadModal";
import StoryViewer from "@/components/profile/StoryViewer";
import { getUserStories } from "@/services/storyService";

export default function ProfileHeader({
  profile,
  isOwnProfile,
  onEdit,
  isFollowing,
  onFollowChange,
  postsCount = 0,
}) {
  const [showFullBio, setShowFullBio] = useState(false);

  const name = profile?.name || "Community Member";
  const username = profile?.username || "user";
  const bio = profile?.bio || "No bio added yet.";

  const [showCreateHighlight, setShowCreateHighlight] = useState(false);
  const [selectedHighlight, setSelectedHighlight] = useState(null);
  const [highlightsRefreshKey, setHighlightsRefreshKey] = useState(0);

  const [showStoryUpload, setShowStoryUpload] = useState(false);
  const [showStoryViewer, setShowStoryViewer] = useState(false);

  const [hasActiveStory, setHasActiveStory] = useState(false);
  const [hasUnseenStory, setHasUnseenStory] = useState(false);

  const [storyRefreshKey, setStoryRefreshKey] = useState(0);
  const [showAvatarViewer, setShowAvatarViewer] = useState(false);

  useEffect(() => {
    if (!showAvatarViewer) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowAvatarViewer(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showAvatarViewer]);

  useEffect(() => {
    let cancelled = false;

    const fetchStoryStatus = async () => {
      try {
        const response = await getUserStories(username);

        if (cancelled) return;

        setHasActiveStory(response.hasActiveStory || false);
        setHasUnseenStory(response.hasUnseenStory || false);
      } catch (error) {
        if (!cancelled) {
          setHasActiveStory(false);
          setHasUnseenStory(false);
        }
      }
    };

    fetchStoryStatus();

    return () => {
      cancelled = true;
    };
  }, [username, storyRefreshKey]);

  const handleStoryCreated = () => {
    setShowStoryUpload(false);
    setStoryRefreshKey((previous) => previous + 1);
  };

  const handleStoryViewerClose = () => {
    setShowStoryViewer(false);
    setStoryRefreshKey((previous) => previous + 1);
  };

  const avatarUrl =
    profile?.avatar ||
    `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(username)}`;

  const followersCount =
    profile?.followersCount ?? profile?.followers?.length ?? 0;

  const followingCount =
    profile?.followingCount ?? profile?.following?.length ?? 0;

  const profilePath = `/profile/${encodeURIComponent(username)}`;

  const handleFollowChange = (following) => {
    onFollowChange?.(following);

    setHighlightsRefreshKey((previous) => previous + 1);

    if (!following) {
      setSelectedHighlight(null);
    }
  };

  const handleHighlightCreated = () => {
    setShowCreateHighlight(false);
    setHighlightsRefreshKey((previous) => previous + 1);
  };

  const handleHighlightDeleted = () => {
    setSelectedHighlight(null);
    setHighlightsRefreshKey((previous) => previous + 1);
  };

  return (
    <section className="w-full min-w-0 overflow-hidden bg-white">

      {/* Profile navigation */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-3 sm:px-6 sm:py-4">
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
            {username}
          </h1>

          <p className="truncate text-xs text-slate-500">
            {name}
          </p>
        </div>

        {isOwnProfile && (
          <Link
            href="/settings"
            aria-label="Settings"
            className="shrink-0 rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
          >
            <Settings size={21} />
          </Link>
        )}
      </div>

      <div className="px-3 py-5 sm:px-6 sm:py-7">

        {/* Avatar and statistics */}
        <div className="flex items-center gap-4 sm:gap-8 md:gap-12">

          {/* Avatar */}
          <div className="relative h-[76px] w-[76px] shrink-0 sm:h-28 sm:w-28 md:h-32 md:w-32">

            <button
              type="button"
              onClick={() => {
                if (hasActiveStory) {
                  setShowStoryViewer(true);
                }
                setShowAvatarViewer(true);
              }}
              aria-label={
                hasActiveStory
                  ? `View ${username}'s Story`
                  : `${name}'s avatar`
              }
              className={`h-full w-full overflow-hidden rounded-full border-2 border-white bg-slate-100 ${
                hasActiveStory
                  ? isOwnProfile || hasUnseenStory
                    ? "ring-4 ring-emerald-500 ring-offset-2"
                    : "ring-4 ring-slate-300 ring-offset-2"
                  : "border-slate-200"
              }`}
            >
              <img
                src={avatarUrl}
                alt={`${name}'s avatar`}
                className="h-full w-full object-cover"
              />
            </button>

            {/* Add Story */}
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setShowStoryUpload(true)}
                aria-label="Add Story"
                className="absolute bottom-0 right-0 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-md transition hover:scale-110 hover:bg-indigo-700 sm:h-8 sm:w-8"
              >
                <Plus size={18} />
              </button>
            )}
          </div>

          {/* Statistics */}
          <div className="grid min-w-0 flex-1 grid-cols-3 gap-1 text-center sm:gap-4">

            <div className="rounded-lg py-2">
              <p className="text-base font-bold text-slate-900 sm:text-xl md:text-2xl">
                {postsCount}
              </p>
              <p className="text-[11px] text-slate-500 sm:text-sm">
                Posts
              </p>
            </div>

            <Link
              href={`${profilePath}/followers`}
              className="rounded-lg py-2 transition hover:bg-slate-50"
            >
              <p className="text-base font-bold text-slate-900 sm:text-xl md:text-2xl">
                {followersCount}
              </p>
              <p className="text-[11px] text-slate-500 sm:text-sm">
                Followers
              </p>
            </Link>

            <Link
              href={`${profilePath}/following`}
              className="rounded-lg py-2 transition hover:bg-slate-50"
            >
              <p className="text-base font-bold text-slate-900 sm:text-xl md:text-2xl">
                {followingCount}
              </p>
              <p className="text-[11px] text-slate-500 sm:text-sm">
                Following
              </p>
            </Link>

          </div>
        </div>

        {/* Name and bio */}
        <div className="mt-5 min-w-0">

          <h2 className="break-words text-sm font-bold text-slate-900 sm:text-base">
            {name}
          </h2>

          <p
            className={`mt-1 max-w-2xl whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 ${
              showFullBio ? "" : "line-clamp-3"
            }`}
          >
            {bio}
          </p>

          {bio.length > 120 && (
            <button
              type="button"
              onClick={() => setShowFullBio((previous) => !previous)}
              className="mt-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              {showFullBio ? "Show less" : "Read more"}
            </button>
          )}

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">

            {profile?.location && (
              <span className="flex min-w-0 items-center gap-1">
                <MapPin size={14} className="shrink-0" />
                <span className="break-words">{profile.location}</span>
              </span>
            )}

            {profile?.createdAt && (
              <span className="flex items-center gap-1">
                <CalendarDays size={14} className="shrink-0" />
                Joined {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            )}

          </div>
        </div>

        {/* Profile actions */}
        <div className="mt-5 w-full">

          {isOwnProfile ? (

            <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">

              <button
                type="button"
                onClick={onEdit}
                className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:px-3 sm:text-sm"
              >
                <Pencil size={15} className="shrink-0" />
                <span className="truncate">Edit Profile</span>
              </button>

              <Link
                href="/saved-post"
                className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:px-3 sm:text-sm"
              >
                <Bookmark size={15} className="shrink-0" />
                <span className="truncate">Saved Posts</span>
              </Link>

              <Link
                href="/create-post"
                className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:px-3 sm:text-sm"
              >
                <ImagePlus size={15} className="shrink-0" />
                <span className="truncate">Create Post</span>
              </Link>

              <Link
                href={`${profilePath}/posts`}
                className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-2 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:px-3 sm:text-sm"
              >
                <Grid3X3 size={15} className="shrink-0" />
                <span className="truncate">My Posts</span>
              </Link>

            </div>

          ) : (

            <div className="flex w-full flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1">
                <FollowButton
                  userId={profile._id}
                  initialFollowing={isFollowing}
                  onFollowChange={handleFollowChange}
                />
              </div>

              <div className="min-w-0 flex-1">
                <MessageButton userId={profile._id} />
              </div>
            </div>

          )}

        </div>

        {/* Highlights */}
        <div className="mt-6 sm:mt-8">
          <Highlights
            username={username}
            isOwnProfile={isOwnProfile}
            onCreate={() => setShowCreateHighlight(true)}
            onSelect={setSelectedHighlight}
            refreshKey={highlightsRefreshKey}
          />
        </div>

        {/* Profile tabs */}
        <div className="mt-7 flex border-t border-slate-200">

          <div className="flex flex-1 items-center justify-center border-t-2 border-slate-900 py-3 text-slate-900">
            <Grid3X3 size={19} />
          </div>

          <div className="flex flex-1 items-center justify-center border-t-2 border-transparent py-3 text-slate-400">
            <Users size={19} />
          </div>

        </div>

      </div>

      {/* Create Highlight */}
      {showCreateHighlight && (
        <CreateHighlightModal
          onClose={() => setShowCreateHighlight(false)}
          onCreated={handleHighlightCreated}
        />
      )}

      {/* Highlight Viewer */}
      {selectedHighlight && (
        <HighlightViewer
          highlight={selectedHighlight}
          isOwner={isOwnProfile}
          onClose={() => setSelectedHighlight(null)}
          onDeleted={handleHighlightDeleted}
        />
      )}

      {/* Story Upload */}
      {showStoryUpload && (
        <StoryUploadModal
          onClose={() => setShowStoryUpload(false)}
          onCreated={handleStoryCreated}
        />
      )}

      {/* Story Viewer */}
      {showStoryViewer && (
        <StoryViewer
          username={username}
          isOwner={isOwnProfile}
          onClose={handleStoryViewerClose}
          onStoriesChanged={() =>
            setStoryRefreshKey((previous) => previous + 1)
          }
        />
      )}

      {/* Avatar Viewer */}
      {showAvatarViewer && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-3 sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowAvatarViewer(false);
            }
          }}
        >
          <button
            type="button"
            onClick={() => setShowAvatarViewer(false)}
            aria-label="Close profile picture"
            className="absolute right-3 top-3 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:right-5 sm:top-5 sm:p-3"
          >
            <X size={24} />
          </button>

          <div className="flex max-h-[85dvh] max-w-[95vw] items-center justify-center">
            <img
              src={avatarUrl}
              alt={`${name}'s profile picture`}
              className="max-h-[85dvh] max-w-[95vw] rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

    </section>
  );
}
