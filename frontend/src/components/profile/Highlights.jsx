"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2 } from "lucide-react";

import { getUserHighlights, getHighlightImageUrl } from "@/services/highlightService";

export default function Highlights({
  username,
  isOwnProfile,
  onCreate,
  onSelect,
  refreshKey = 0,
}) {
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchHighlights = async () => {
      try {
        setLoading(true);

        const response = await getUserHighlights(username);

        const data =
          response.highlights ||
          response.data?.highlights ||
          [];

        if (isMounted) {
          setHighlights(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        // A non-follower may receive 404 because Highlights are private.
        if (isMounted) {
          setHighlights([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (username) {
      fetchHighlights();
    }

    return () => {
      isMounted = false;
    };
  }, [username, refreshKey]);

  if (loading) {
    return (
      <section className="flex items-center gap-2 py-5 text-sm text-slate-400">
        <Loader2 size={16} className="animate-spin" />
        Loading Highlights...
      </section>
    );
  }

  // Don't show an empty Highlights section on someone else's profile.
  if (!isOwnProfile && highlights.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-slate-100 pb-6 mt-10">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-slate-900">
          Story Highlights
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          {isOwnProfile
            ? "Keep your favorite moments on your profile"
            : `Highlights shared by @${username}`}
        </p>
      </div>

      <div className="flex gap-5 overflow-x-auto pb-2">
        {/* Add Highlight button - owner only */}
        {isOwnProfile && (
          <button
            type="button"
            onClick={onCreate}
            className="flex shrink-0 flex-col items-center gap-2"
          >
            <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-indigo-500 hover:bg-indigo-50 sm:h-20 sm:w-20">
              <Plus size={27} className="text-slate-600" />
            </span>

            <span className="text-xs font-medium text-slate-700">
              New
            </span>
          </button>
        )}

        {/* Existing Highlights */}
        {highlights.map((highlight) => {
          const cover = highlight.images?.[0];

          if (!cover) return null;

          return (
            <button
              key={highlight._id}
              type="button"
              onClick={() => onSelect?.(highlight)}
              className="flex shrink-0 flex-col items-center gap-2"
            >
              <span className="h-[76px] w-[76px] overflow-hidden rounded-full border-2 border-indigo-500 p-[3px] sm:h-20 sm:w-20">
                <img
                  src={getHighlightImageUrl(cover.mediaUrl)}
                  alt="Highlight cover"
                  crossOrigin="use-credentials"
                  loading="lazy"
                  className="h-full w-full rounded-full object-cover"
                />
              </span>

              <span className="max-w-[84px] truncate text-xs font-medium text-slate-700">
                {new Date(highlight.createdAt).toLocaleDateString()}
              </span>
            </button>
          );
        })}

        {isOwnProfile && highlights.length === 0 && (
          <p className="self-center text-xs text-slate-400">
            Your Highlights will appear here.
          </p>
        )}
      </div>
    </section>
  );
}