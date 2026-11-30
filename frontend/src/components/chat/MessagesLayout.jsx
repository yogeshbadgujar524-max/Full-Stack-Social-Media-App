
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    MessageCircle,
    Loader2,
    RefreshCw,
} from "lucide-react";

import { getConversations } from "@/services/messageService";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";

import ConversationCard from "@/components/chat/ConversationCard";
import ChatWindow from "@/components/chat/ChatWindow";

export default function MessagesLayout({ conversationId = null }) {
    const { user } = useAuth();
    const { socket, connected } = useSocket();

    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const currentUserId = user?._id || user?.id;

    const fetchConversations = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getConversations();

            const list =
                response.conversations ||
                response.data ||
                [];

            setConversations(Array.isArray(list) ? list : []);
        } catch (err) {
            setError(err.message || "Unable to load conversations.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    // Refresh the list when a new message arrives.
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = () => {
            fetchConversations();
        };

        socket.on("new_message", handleNewMessage);

        return () => {
            socket.off("new_message", handleNewMessage);
        };
    }, [socket, fetchConversations]);

    const hasSelectedConversation = Boolean(conversationId);

    return (
        <div className="w-full px-0 py-0 sm:px-3 sm:py-4">
            <div className="mx-auto flex h-[calc(100dvh-4rem)] min-h-[560px] w-full max-w-[1600px] overflow-hidden border border-gray-200 bg-white shadow-sm sm:h-[calc(100dvh-7rem)] sm:rounded-2xl">

                {/* LEFT: Conversation list */}
                <aside
                    className={`w-full shrink-0 flex-col border-r border-gray-200 bg-white md:flex md:w-[340px] lg:w-[380px] ${hasSelectedConversation ? "hidden" : "flex"
                        }`}
                >
                    {/* Sidebar header */}
                    <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">
                                Messages
                            </h1>

                            <div className="mt-1 flex items-center gap-2">
                                <span
                                    className={`h-2 w-2 rounded-full ${connected ? "bg-green-500" : "bg-gray-400"
                                        }`}
                                />

                                <span className="text-xs text-gray-500">
                                    {connected ? "Connected" : "Connecting..."}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={fetchConversations}
                            disabled={loading}
                            aria-label="Refresh conversations"
                            className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={18}
                                className={loading ? "animate-spin" : ""}
                            />
                        </button>
                    </div>

                    {/* Conversation cards */}
                    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
                        {error && (
                            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        {loading ? (
                            <div className="flex justify-center py-12">
                                <Loader2
                                    size={28}
                                    className="animate-spin text-indigo-600"
                                />
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="px-4 py-12 text-center">
                                <MessageCircle
                                    size={36}
                                    className="mx-auto mb-3 text-gray-400"
                                />

                                <h2 className="font-semibold text-gray-800">
                                    No conversations yet
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Visit someone's profile to start a conversation.
                                </p>
                            </div>
                        ) : (
                            conversations.map((conversation) => (
                                <ConversationCard
                                    key={conversation._id}
                                    conversation={conversation}
                                    currentUserId={currentUserId}
                                    isActive={
                                        String(conversation._id) ===
                                        String(conversationId)
                                    }
                                />
                            ))
                        )}
                    </div>
                </aside>

                {/* RIGHT: Selected chat */}
                <main
                    className={`min-h-0 min-w-0 flex-1 bg-gray-50 ${hasSelectedConversation ? "flex" : "hidden md:flex"
                        }`}
                >
                    {hasSelectedConversation ? (
                        <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
                            <ChatWindow conversationId={conversationId} />
                        </div>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                            <div className="mb-5 rounded-2xl bg-indigo-100 p-5 text-indigo-600">
                                <MessageCircle size={42} />
                            </div>

                            <h2 className="text-xl font-bold text-gray-900">
                                Your messages
                            </h2>

                            <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
                                Select a conversation from the left to start chatting.
                                Your private conversations will appear here.
                            </p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
