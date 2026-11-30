"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Loader2 } from "lucide-react";

import { createConversation } from "@/services/messageService";

export default function MessageButton({ userId }) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleMessage = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await createConversation(userId);

      const conversation =
        response.conversation ||
        response.data ||
        response;

      const conversationId =
        conversation?._id ||
        conversation?.conversation?._id;

      if (!conversationId) {
        throw new Error("Conversation ID was not returned.");
      }

      router.push(`/messages/${conversationId}`);
    } catch (err) {
      setError(err.message || "Unable to open conversation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleMessage}
        disabled={loading}
        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <MessageCircle size={17} />
        )}

        Message
      </button>

      {error && (
        <p className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}