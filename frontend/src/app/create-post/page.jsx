
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import CreatePost from "@/components/feed/CreatePost";

export default function CreatePostPage() {
  const router = useRouter();
  const { user } = useAuth();

  const handlePostCreated = () => {
    if (!user?.username) {
      router.push("/feed");
      return;
    }

    router.push(
      `/profile/${encodeURIComponent(user.username)}/posts`
    );
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto text-indigo-600" size={28} />
          <p className="text-slate-500 mt-3">Loading your account...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <Link
        href={`/profile/${encodeURIComponent(user.username)}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
      >
        <ArrowLeft size={18} />
        Back to profile
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Create a Post
        </h1>
        <p className="text-slate-500 mt-2">
          Share something with your community.
        </p>
      </div>

      <CreatePost
        user={user}
        onPostCreated={handlePostCreated}
      />
    </main>
  );
}
