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
    // Inform ProfilePage about the updated follow status.
    onFollowChange?.(following);

    // Refresh Highlights after follow/unfollow.
    setHighlightsRefreshKey((previous) => previous + 1);

    // Close viewer if access is lost after unfollowing.
    if (!following) {
      setSelectedHighlight(null);
    }
  };

  const handleHighlightCreated = () => {
    setShowCreateHighlight(false);

    // Fetch the newly published Highlight.
    setHighlightsRefreshKey((previous) => previous + 1);
  };

  const handleHighlightDeleted = () => {
    setSelectedHighlight(null);

    // Refresh the Highlight list after deletion.
    setHighlightsRefreshKey((previous) => previous + 1);
  };

  return (
    <section className="overflow-hidden bg-white">

      {/* Profile top navigation */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-6">
        <div>
          <h1 className="text-base font-bold text-slate-900">
            {username}
          </h1>
          <p className="text-xs text-slate-500">
            {name}
          </p>
        </div>

        {isOwnProfile && (
          <Link
            href="/settings"
            aria-label="Settings"
            className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100"
          >
            <Settings size={21} />
          </Link>
        )}
      </div>

      <div className="px-4 py-5 sm:px-6">

        {/* Avatar and profile statistics */}
        <div className="flex items-center gap-5 sm:gap-10">

          <div className="relative h-20 w-20 shrink-0 sm:h-28 sm:w-28">

            {/* Profile avatar with Story ring */}
            <button
              type="button"
              onClick={() => {
                if (hasActiveStory) {
                  setShowStoryViewer(true);
                }
                setShowAvatarViewer(true)
              }}
              aria-label={hasActiveStory ? `View ${username}'s Story` : `${name}'s avatar`}
              className={`h-full w-full overflow-hidden rounded-full border-2 border-white bg-slate-100 ${hasActiveStory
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


            {/* Showing profile avatar */}
            {/* <button
              type="button"
              onClick={() => setShowAvatarViewer(true)}
              aria-label="View profile picture"
              className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 transition hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-indigo-200 sm:h-28 sm:w-28"
            >
              <img
                src={avatarUrl}
                alt={`${name}'s avatar`}
                className="h-full w-full object-cover"
              />
            </button> */}

            {/* Add Story button - only on own profile */}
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

          <div className="grid flex-1 grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-lg font-bold text-slate-900 sm:text-xl">
                {postsCount}
              </p>
              <p className="text-xs text-slate-500 sm:text-sm">
                Posts
              </p>
            </div>

            <Link
              href={`${profilePath}/followers`}
              className="rounded-lg transition hover:bg-slate-50"
            >
              <p className="text-lg font-bold text-slate-900 sm:text-xl">
                {followersCount}
              </p>
              <p className="text-xs text-slate-500 sm:text-sm">
                Followers
              </p>
            </Link>

            <Link
              href={`${profilePath}/following`}
              className="rounded-lg transition hover:bg-slate-50"
            >
              <p className="text-lg font-bold text-slate-900 sm:text-xl">
                {followingCount}
              </p>
              <p className="text-xs text-slate-500 sm:text-sm">
                Following
              </p>
            </Link>
          </div>
        </div>

        {/* Name and bio */}
        <div className="mt-5">
          <h2 className="text-sm font-bold text-slate-900">
            {name}
          </h2>

          <p
            className={`mt-1 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-slate-700 ${showFullBio ? "" : "line-clamp-3"
              }`}
          >
            {bio}
          </p>

          {bio.length > 120 && (
            <button
              onClick={() => setShowFullBio((previous) => !previous)}
              className="mt-1 text-xs font-semibold text-indigo-600"
            >
              {showFullBio ? "Show less" : "Read more"}
            </button>
          )}

          <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
            {profile?.location && (
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                {profile.location}
              </span>
            )}

            {profile?.createdAt && (
              <span className="flex items-center gap-1">
                <CalendarDays size={14} />
                Joined {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        {/* Profile actions */}
        <div className="mt-5 flex flex-wrap items-center gap-2">

          {isOwnProfile ? (
            <>

              < div className="flex-2 flex items-center justify-center gap-5 grid grid-cols-2 lg:grid-cols-4">
                {/* Existing Edit Profile styling is preserved */}
                <button
                  onClick={onEdit}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>

                <Link
                  href="/saved-post"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Bookmark size={16} />
                  Saved Posts
                </Link>

                <Link
                  href="/create-post"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <ImagePlus size={16} />
                  Create Post
                </Link>

                <Link
                  href={`${profilePath}/posts`}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Grid3X3 size={16} />
                  My Posts
                </Link>
              </div>
            </>
          ) : (
            <>
              <FollowButton
                userId={profile._id}
                initialFollowing={isFollowing}
                onFollowChange={handleFollowChange}
              />

              <MessageButton userId={profile._id} />
            </>
          )}
        </div>

        {/* Story highlights - visual placeholder */}
        {/* {isOwnProfile && (
          <div className="mt-7">
            <h3 className="text-sm font-bold text-slate-900">
              Story Highlights
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Keep your favorite stories on your profile
            </p>

            <div className="mt-4 flex gap-5">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-slate-300 bg-white sm:h-20 sm:w-20">
                  <Plus size={25} className="text-slate-500" />
                </div>
                <span className="text-xs text-slate-600">New</span>
              </div>
            </div>
          </div>
        )} */}


        <Highlights
          username={username}
          isOwnProfile={isOwnProfile}
          onCreate={() => setShowCreateHighlight(true)}
          onSelect={setSelectedHighlight}
          refreshKey={highlightsRefreshKey}
        />

        {/* Profile content tabs */}
        <div className="mt-7 flex border-t border-slate-200">
          <div className="flex flex-1 items-center justify-center border-t-2 border-slate-900 py-3 text-slate-900">
            <Grid3X3 size={19} />
          </div>

          <div className="flex flex-1 items-center justify-center border-t-2 border-transparent py-3 text-slate-400">
            <Users size={19} />
          </div>
        </div>

      </div>


      {showCreateHighlight && (
        <CreateHighlightModal
          onClose={() => setShowCreateHighlight(false)}
          onCreated={handleHighlightCreated}
        />
      )}

      {selectedHighlight && (
        <HighlightViewer
          highlight={selectedHighlight}
          isOwner={isOwnProfile}
          onClose={() => setSelectedHighlight(null)}
          onDeleted={handleHighlightDeleted}
        />
      )}


      {showStoryUpload && (
        <StoryUploadModal
          onClose={() => setShowStoryUpload(false)}
          onCreated={handleStoryCreated}
        />
      )}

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


      {showAvatarViewer && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4"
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
            className="absolute right-5 top-5 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
          >
            <X size={24} />
          </button>

          <div className="flex max-h-[85vh] max-w-[90vw] items-center justify-center">
            <img
              src={avatarUrl}
              alt={`${name}'s profile picture`}
              className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </section>
  );
}
