
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import {
    getUserProfile,
    getUserPosts,
    updateMyProfile,
} from "@/services/userService";

import ProfileHeader from "@/components/profile/ProfileHeader";
import EditProfile from "@/components/profile/EditProfile";
import { Grid3X3 } from "lucide-react";

const getFollowStatus = (profile, currentUserId) => {
    if (!profile || !currentUserId) return false;

    if (typeof profile.isFollowing === "boolean") {
        return profile.isFollowing;
    }

    const followers = profile.followers || [];

    return followers.some((follower) => {
        const followerId =
            typeof follower === "string"
                ? follower
                : follower?._id;

        return String(followerId) === String(currentUserId);
    });
};

export default function ProfilePage() {
    const params = useParams();
    const username = params.username;

    const router = useRouter();

    const { user, checkAuth } = useAuth();

    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [showEdit, setShowEdit] = useState(false);

    const [isFollowing, setIsFollowing] = useState(false);


    const isOwnProfile =
        Boolean(user?.username) &&
        user.username === username;

    const fetchProfile = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResponse] = await Promise.all([
                getUserProfile(username),
            ]);

            const profileData =
                profileResponse.user ||
                profileResponse.data?.user ||
                profileResponse.data ||
                profileResponse;

            setProfile(profileData);

            setIsFollowing(
                getFollowStatus(profileData, user?._id)
            );

            if (profileData?._id) {
                const postsResponse = await getUserPosts(profileData._id);

                const userPosts =
                    postsResponse.posts ||
                    postsResponse.data?.posts ||
                    postsResponse.data ||
                    [];

                setPosts(Array.isArray(userPosts) ? userPosts : []);
            } else {
                setPosts([]);
            }
        } catch (err) {
            setError(err.message || "Unable to load profile.");
        } finally {
            setLoading(false);
        }
    }, [username, user?._id]);

    useEffect(() => {
        if (username) {
            fetchProfile();
        }
    }, [username, fetchProfile]);

    const handleUpdateProfile = async (formData) => {
        try {
            setSaving(true);
            setError("");

            const response = await updateMyProfile(formData);

            const updatedUser =
                response.user ||
                response.data?.user ||
                response.data;

            setProfile((previous) => ({
                ...previous,
                ...formData,
                ...(updatedUser && typeof updatedUser === "object"
                    ? updatedUser
                    : {}),
            }));

            setShowEdit(false);

            if (formData.username !== username) {
                router.replace(
                    `/profile/${encodeURIComponent(formData.username)}`
                );
            } else {
                await fetchProfile();
            }

            await checkAuth();

        } catch (err) {
            setError(err.message || "Unable to update profile.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeletePost = (postId) => {
        setPosts((previous) =>
            previous.filter((post) => post._id !== postId)
        );
    };

    if (loading) {
        return (
            <div className="text-center py-20 text-slate-500">
                Loading profile...
            </div>
        );
    }

    if (error && !profile) {
        return (
            <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl text-center">
                <p className="text-red-600">{error}</p>
                <button
                    onClick={fetchProfile}
                    className="mt-4 text-indigo-600 font-semibold"
                >
                    Try again
                </button>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="text-center py-20 text-slate-500">
                User profile not found.
            </div>
        );
    }


    return (
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6 lg:px-8">

            <ProfileHeader
                profile={profile}
                isOwnProfile={isOwnProfile}
                onEdit={() => setShowEdit(true)}
                isFollowing={isFollowing}
                onFollowChange={setIsFollowing}
                postsCount={posts.length}
            />

            {error && (
                <p className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                    {error}
                </p>
            )}


            <section className="w-full">

                {/* Posts heading */}
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-slate-900">
                        {isOwnProfile ? "My Posts" : `${profile.name}'s Posts`}
                    </h2>

                    <span className="text-sm text-slate-500">
                        {posts.length} posts
                    </span>
                </div>

                {posts.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                        <Grid3X3
                            size={36}
                            className="mx-auto text-slate-300"
                        />

                        <h3 className="mt-4 font-semibold text-slate-800">
                            No posts yet
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Posts shared by this user will appear here.
                        </p>
                    </div>
                ) : (

                    /* Responsive post grid */
                    <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                        {posts.map((post) => {
                            const mediaItems = post.media?.length
                                ? post.media
                                : (post.images || []).map((url) => ({
                                    type: "image",
                                    url,
                                }));

                            const firstMedia = mediaItems[0];

                            const API_URL =
                                (process.env.NEXT_PUBLIC_API_URL ||
                                    "https://full-stack-social-media-app-1-5yrm.onrender.com/api"
                                ).replace(/\/$/, "");


                            const mediaUrl = firstMedia
                                ? firstMedia.url?.replace(
                                    /^https?:\/\/localhost:5000\/api/,
                                    API_URL
                                ) || (
                                    firstMedia.fileId
                                        ? `${API_URL}/media/${firstMedia.fileId}`
                                        : null
                                )
                                : null;

                            const isVideo = firstMedia?.type === "video";

                            return (
                                <article
                                    key={post._id}
                                    className="flex min-w-0 w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                                >

                                    {/* Image or video */}
                                    {mediaUrl && (
                                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">

                                            {isVideo ? (
                                                <video
                                                    src={mediaUrl}
                                                    controls
                                                    preload="metadata"
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <img
                                                    src={mediaUrl}
                                                    alt="Post image"
                                                    loading="lazy"
                                                    className="h-full w-full object-cover"
                                                />
                                            )}

                                            {mediaItems.length > 1 && (
                                                <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
                                                    +{mediaItems.length - 1} more
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Text-only post */}
                                    {!mediaUrl && (
                                        <div className="flex min-h-[220px] flex-1 items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6 sm:p-8">
                                            <p className="w-full whitespace-pre-wrap break-words text-center text-base leading-7 text-slate-700">
                                                {post.content || "No content available"}
                                            </p>
                                        </div>
                                    )}

                                    {/* Caption */}
                                    {mediaUrl && post.content && (
                                        <div className="flex-1 p-5">
                                            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                                                {post.content}
                                            </p>
                                        </div>
                                    )}

                                    {/* Footer */}
                                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 px-5 py-3">
                                        <span className="text-xs text-slate-400">
                                            {post.createdAt
                                                ? new Date(post.createdAt).toLocaleDateString()
                                                : "Community post"}
                                        </span>

                                        {/* <span className="text-xs font-semibold text-indigo-600">
                                            View Post
                                        </span> */}
                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

            </section>



            {showEdit && (
                <EditProfile
                    profile={profile}
                    onSave={handleUpdateProfile}
                    onClose={() => setShowEdit(false)}
                    saving={saving}
                />
            )}

        </div>
    );
}
