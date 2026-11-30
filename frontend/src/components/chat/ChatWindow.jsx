"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Send,
    Loader2,
    MessageCircle,
    UserRound,
    Smile,
    Paperclip,
    X,
    FileText,
} from "lucide-react";

import EmojiPicker from "emoji-picker-react";

import {
    getConversations,
    getMessages,
    sendMessage,
    sendMediaMessage,
    editMessage,
    deleteMessage,
    markConversationAsRead,
} from "@/services/messageService";

import { useAuth } from "@/context/AuthContext";
import MessageBubble from "./MessageBubble";
import { useSocket } from "@/context/SocketContext";

export default function ChatWindow({ conversationId }) {

    const { socket, connected } = useSocket();

    const router = useRouter();
    const { user } = useAuth();

    const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);

    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");


    const [attachments, setAttachments] = useState([]);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    const fileInputRef = useRef(null);
    const attachmentsRef = useRef([]);


    const bottomRef = useRef(null);

    const typingTimeoutRef = useRef(null);
    const isTypingRef = useRef(false);

    const currentUserId = user?._id || user?.id;


    useEffect(() => {
        return () => {
            attachmentsRef.current.forEach((file) => {
                if (file.preview) {
                    URL.revokeObjectURL(file.preview);
                }
            });
        };
    }, []);

    const fetchChat = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [conversationResponse, messageResponse] =
                await Promise.all([
                    getConversations(),
                    getMessages(conversationId),
                ]);

            const conversationList =
                conversationResponse.conversations ||
                conversationResponse.data ||
                [];

            const selectedConversation = conversationList.find(
                (item) => String(item._id) === String(conversationId)
            );

            const messageList =
                messageResponse.messages ||
                messageResponse.data ||
                [];

            setConversation(selectedConversation || null);
            setMessages(Array.isArray(messageList) ? messageList : []);

            await markConversationAsRead(conversationId);
        } catch (err) {
            setError(err.message || "Unable to load this conversation.");
        } finally {
            setLoading(false);
        }
    }, [conversationId]);

    useEffect(() => {
        if (!socket || !conversationId) return;

        const joinConversation = () => {
            socket.emit("join_conversation", {
                conversationId,
            });
        };

        const handleNewMessage = (payload) => {
            const incomingMessage =
                payload?.message ||
                payload?.data?.message ||
                payload?.data ||
                payload;

            if (!incomingMessage?._id) return;

            // Prevent duplicate messages if our REST request
            // and Socket.io event both return the same message.
            setMessages((previous) => {
                const alreadyExists = previous.some(
                    (message) =>
                        String(message._id) === String(incomingMessage._id)
                );

                if (alreadyExists) return previous;

                return [...previous, incomingMessage];
            });

            const senderId =
                typeof incomingMessage.sender === "string"
                    ? incomingMessage.sender
                    : incomingMessage.sender?._id ||
                    incomingMessage.sender?.id;

            if (String(senderId) !== String(currentUserId)) {
                markConversationAsRead(conversationId).catch((err) => {
                    console.error("Unable to mark message as read:", err);
                });
            }
        };

        socket.on("connect", joinConversation);

        socket.on("new_message", handleNewMessage);

        // Join immediately if the socket is already connected.
        if (socket.connected) {
            joinConversation();
        }

        return () => {
            socket.off("connect", joinConversation);
            socket.off("new_message", handleNewMessage);

            socket.emit("leave_conversation", {
                conversationId,
            });
        };
    }, [socket, conversationId]);


    // Typing Indicator
    useEffect(() => {
        if (!socket || !conversationId) return;

        const handleUserTyping = (payload) => {
            if (
                payload?.conversationId &&
                String(payload.conversationId) !== String(conversationId)
            ) {
                return;
            }

            const typingUserId = payload?.userId;

            // Ignore typing events from the current user.
            if (
                typingUserId &&
                String(typingUserId) === String(currentUserId)
            ) {
                return;
            }

            setIsOtherUserTyping(true);
        };

        const handleUserStoppedTyping = (payload) => {
            if (
                payload?.conversationId &&
                String(payload.conversationId) !== String(conversationId)
            ) {
                return;
            }

            const typingUserId = payload?.userId;

            if (
                typingUserId &&
                String(typingUserId) === String(currentUserId)
            ) {
                return;
            }

            setIsOtherUserTyping(false);
        };

        socket.on("typing", handleUserTyping);
        socket.on("stop_typing", handleUserStoppedTyping);

        return () => {
            socket.off("typing", handleUserTyping);
            socket.off("stop_typing", handleUserStoppedTyping);
        };
    }, [socket, conversationId, currentUserId]);

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        fetchChat();
    }, [fetchChat]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    // Online / Offline Presence
    useEffect(() => {
        if (!socket || !conversationId) return;

        const updateParticipantStatus = (payload, isOnline) => {
            console.log(
                isOnline ? "User online:" : "User offline:",
                payload
            );

            const userId =
                payload?.userId ||
                payload?.user?._id ||
                payload?.user?.id ||
                payload?._id;

            if (!userId) return;

            // Ignore our own presence event.
            if (String(userId) === String(currentUserId)) return;

            setConversation((previous) => {
                if (!previous) return previous;

                return {
                    ...previous,
                    participants: (previous.participants || []).map(
                        (participant) => {
                            if (typeof participant === "string") {
                                return participant;
                            }

                            const participantId =
                                participant?._id || participant?.id;

                            if (String(participantId) !== String(userId)) {
                                return participant;
                            }

                            return {
                                ...participant,
                                isOnline,
                                lastSeen: payload?.lastSeen || participant.lastSeen,
                            };
                        }
                    ),
                };
            });
        };

        const handleUserOnline = (payload) => {
            updateParticipantStatus(payload, true);
        };

        const handleUserOffline = (payload) => {
            updateParticipantStatus(payload, false);
        };

        socket.on("user_online", handleUserOnline);
        socket.on("user_offline", handleUserOffline);

        return () => {
            socket.off("user_online", handleUserOnline);
            socket.off("user_offline", handleUserOffline);
        };
    }, [socket, conversationId, currentUserId]);



    useEffect(() => {
        if (!socket || !conversationId || !currentUserId) return;

        const handleMessagesRead = (payload) => {
            if (
                String(payload?.conversationId) !== String(conversationId) ||
                !payload?.readerId ||
                String(payload.readerId) === String(currentUserId)
            ) {
                return;
            }

            const readIds = new Set(
                (payload.messageIds || []).map(String)
            );

            setMessages((previous) =>
                previous.map((message) => {
                    if (!readIds.has(String(message._id))) {
                        return message;
                    }

                    const existingReadBy = Array.isArray(message.readBy)
                        ? message.readBy.map((id) =>
                            typeof id === "string"
                                ? id
                                : String(id?._id || id)
                        )
                        : [];

                    if (existingReadBy.includes(String(payload.readerId))) {
                        return message;
                    }

                    return {
                        ...message,
                        readBy: [
                            ...existingReadBy,
                            String(payload.readerId),
                        ],
                    };
                })
            );
        };

        socket.on("messages_read", handleMessagesRead);

        return () => {
            socket.off("messages_read", handleMessagesRead);
        };
    }, [socket, conversationId, currentUserId]);


    const handleSendMessage = async (event) => {
        event.preventDefault();

        const trimmedContent = content.trim();

        // Don't send an empty message
        if ((!trimmedContent && attachments.length === 0) || sending) {
            return;
        }

        try {
            setSending(true);
            setError("");

            // Stop typing indicator
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            socket?.emit("stop_typing", { conversationId });

            let response;

            // CASE 1: Message contains files
            if (attachments.length > 0) {
                const files = attachments.map((item) => item.file);

                response = await sendMediaMessage(
                    conversationId,
                    trimmedContent,
                    files
                );
            } else {
                // CASE 2: Normal text message
                response = await sendMessage(
                    conversationId,
                    trimmedContent
                );
            }

            const newMessage =
                response.message ||
                response.data?.message ||
                response.data;

            if (newMessage && typeof newMessage === "object") {
                setMessages((previous) => {
                    const exists = previous.some(
                        (message) => message._id === newMessage._id
                    );

                    if (exists) return previous;

                    return [...previous, newMessage];
                });
            } else {
                // Fallback: refresh messages
                const updatedMessages = await getMessages(conversationId);

                setMessages(
                    updatedMessages.messages ||
                    updatedMessages.data?.messages ||
                    []
                );
            }

            // Clear attachment previews
            attachments.forEach((item) => {
                if (item.preview) {
                    URL.revokeObjectURL(item.preview);
                }
            });

            attachmentsRef.current = [];
            setAttachments([]);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            // Clear input
            setContent("");
            setShowEmojiPicker(false);

        } catch (error) {
            setError(error.message || "Unable to send message.");
        } finally {
            setSending(false);
        }
    };

    const handleEditMessage = async (message) => {
        const updatedContent = window.prompt(
            "Edit your message:",
            message.content
        );

        if (
            updatedContent === null ||
            !updatedContent.trim() ||
            updatedContent.trim() === message.content
        ) {
            return;
        }

        try {
            const response = await editMessage(
                message._id,
                updatedContent.trim()
            );

            const updatedMessage =
                response.message ||
                response.data?.message ||
                response.data;

            if (updatedMessage && typeof updatedMessage === "object") {
                setMessages((previous) =>
                    previous.map((item) =>
                        item._id === message._id
                            ? updatedMessage
                            : item
                    )
                );
            } else {
                await fetchChat();
            }
        } catch (err) {
            setError(err.message || "Unable to edit message.");
        }
    };

    const handleDeleteMessage = async (messageId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this message?"
        );

        if (!confirmed) return;

        try {
            await deleteMessage(messageId);

            setMessages((previous) =>
                previous.filter((item) => item._id !== messageId)
            );
        } catch (err) {
            setError(err.message || "Unable to delete message.");
        }
    };


    const handleTyping = (value) => {
        setContent(value);

        if (!socket || !conversationId) return;

        // Notify the other participant only once
        // while the user continues typing.
        if (value.trim() && !isTypingRef.current) {
            isTypingRef.current = true;

            socket.emit("typing", {
                conversationId,
            });
        }

        // Reset the inactivity timeout on every keystroke.
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        if (value.trim()) {
            typingTimeoutRef.current = setTimeout(() => {
                socket.emit("stop_typing", {
                    conversationId,
                });

                isTypingRef.current = false;
            }, 1000);
        } else {
            socket.emit("stop_typing", {
                conversationId,
            });

            isTypingRef.current = false;
        }
    };

    const participants = conversation?.participants || [];

    const otherUser = participants.find((participant) => {
        const participantId =
            typeof participant === "string"
                ? participant
                : participant?._id || participant?.id;

        return String(participantId) !== String(currentUserId);
    });

    const otherUserId =
        typeof otherUser === "string"
            ? otherUser
            : otherUser?._id || otherUser?.id;



    const lastSeenMessage = [...messages].reverse().find((message) => {
        const senderId =
            typeof message.sender === "string"
                ? message.sender
                : message.sender?._id ||
                message.sender?.id ||
                message.senderId;

        const readBy = Array.isArray(message.readBy)
            ? message.readBy.map((id) =>
                typeof id === "string"
                    ? id
                    : String(id?._id || id)
            )
            : [];

        return (
            String(senderId) === String(currentUserId) &&
            otherUserId &&
            readBy.includes(String(otherUserId))
        );
    });


    const allowedFileTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "application/pdf",
        "text/plain",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-powerpoint",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ];

    const handleFileSelection = (event) => {
        const selectedFiles = Array.from(event.target.files || []);

        const availableSlots = 5 - attachments.length;

        if (availableSlots <= 0) {
            setError("Maximum 5 attachments allowed.");
            event.target.value = "";
            return;
        }

        const validFiles = [];

        for (const file of selectedFiles) {
            if (!allowedFileTypes.includes(file.type)) {
                setError(`${file.name}: Unsupported file type.`);
                continue;
            }

            if (file.size > 25 * 1024 * 1024) {
                setError(`${file.name}: Maximum file size is 25 MB.`);
                continue;
            }

            validFiles.push(file);
        }

        const remainingFiles = validFiles.slice(0, availableSlots);

        const newAttachments = remainingFiles.map((file) => ({
            file,
            preview: file.type.startsWith("image/") ||
                file.type.startsWith("video/")
                ? URL.createObjectURL(file)
                : null,
        }));

        setAttachments((previous) => {
            const updated = [...previous, ...newAttachments];
            attachmentsRef.current = updated;
            return updated;
        });

        if (validFiles.length > availableSlots) {
            setError("You can attach a maximum of 5 files.");
        } else if (remainingFiles.length) {
            setError("");
        }

        // Allow selecting the same file again later.
        event.target.value = "";
    };

    const handleRemoveAttachment = (index) => {
        setAttachments((previous) => {
            const removed = previous[index];

            if (removed?.preview) {
                URL.revokeObjectURL(removed.preview);
            }

            const updated = previous.filter((_, i) => i !== index);
            attachmentsRef.current = updated;

            return updated;
        });
    };

    const handleEmojiClick = (emojiData) => {
        handleTyping(content + emojiData.emoji);
    };


    if (loading) {
        return (
            <div className="flex h-full min-h-0 w-full items-center justify-center bg-gray-50">
                <Loader2 size={30} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    if (!conversation) {
        return (
            <div className="p-8 text-center">
                <p className="text-gray-600">
                    Conversation not found or you don't have access.
                </p>
                <button
                    onClick={() => router.push("/messages")}
                    className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-white"
                >
                    Back to messages
                </button>
            </div>
        );
    }

    return (
        <div className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden bg-gray-50">
            {/* Chat header */}
            <div className="flex min-h-[68px] shrink-0 items-center gap-3 border-b border-gray-200 bg-white px-3 py-3 sm:px-5">
                <button
                    onClick={() => router.push("/messages")}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden"
                    aria-label="Back to conversations"
                >
                    <ArrowLeft size={20} />
                </button>

                <Link
                    href={
                        otherUser?.username
                            ? `/profile/${otherUser.username}`
                            : "/messages"
                    }
                    className="flex min-w-0 items-center gap-3"
                >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-indigo-600">
                        {otherUser?.avatar ? (
                            <img
                                src={otherUser.avatar}
                                alt={otherUser.name || "User"}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <UserRound size={21} />
                        )}
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate font-semibold text-gray-900">
                            {otherUser?.name || "Conversation"}
                        </h2>
                        <div className="flex items-center gap-2">
                            <span
                                className={`h-2 w-2 rounded-full ${otherUser?.isOnline
                                    ? "bg-green-500"
                                    : "bg-gray-400"
                                    }`}
                            />

                            <p className="text-xs text-gray-500">
                                {otherUser?.isOnline
                                    ? "Online"
                                    : otherUser?.lastSeen
                                        ? `Last seen ${new Date(
                                            otherUser.lastSeen
                                        ).toLocaleString()}`
                                        : "Offline"}
                            </p>

                            {!connected && (
                                <span className="text-xs text-orange-500">
                                    • Reconnecting...
                                </span>
                            )}
                        </div>
                    </div>
                </Link>
            </div>

            {/* Message history */}
            <div className="min-h-0 min-w-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
                {messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                        <MessageCircle
                            size={40}
                            className="mb-3 text-gray-300"
                        />
                        <p className="font-medium text-gray-700">
                            No messages yet
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Send a message to start the conversation.
                        </p>
                    </div>
                ) : (
                    messages.map((message) => {
                        const senderId =
                            typeof message.sender === "string"
                                ? message.sender
                                : message.sender?._id || message.sender?.id ||
                                message.senderId;

                        const isOwnMessage =
                            String(senderId) === String(currentUserId);

                        return (
                            <MessageBubble
                                key={message._id}
                                message={message}
                                isOwnMessage={isOwnMessage}
                                isSeen={
                                    isOwnMessage &&
                                    String(message._id) === String(lastSeenMessage?._id)
                                }
                                onEdit={handleEditMessage}
                                onDelete={handleDeleteMessage}
                            />
                        );
                    })
                )}

                {isOtherUserTyping && (
                    <div className="flex justify-start">
                        <div className="rounded-2xl rounded-bl-md border border-gray-200 bg-white px-4 py-3 shadow-sm">
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">
                                    typing
                                </span>

                                <div className="flex gap-1">
                                    {[0, 1, 2].map((dot) => (
                                        <span
                                            key={dot}
                                            className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500"
                                            style={{
                                                animationDelay: `${dot * 150}ms`,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={bottomRef} />
            </div>

            {/* Error message */}
            {error && (
                <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-sm text-red-600">
                    {error}
                </p>
            )}

            {/* Message input */}



            {/* Message composer */}
            <div className="relative shrink-0 border-t border-gray-200 bg-white p-3 sm:p-4">

                {/* Attachment previews */}
                {attachments.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-3">
                        {attachments.map((item, index) => (
                            <div
                                key={`${item.file.name}-${index}`}
                                className="relative flex w-28 flex-col overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                            >
                                {item.file.type.startsWith("image/") ? (
                                    <img
                                        src={item.preview}
                                        alt={item.file.name}
                                        className="h-20 w-full object-cover"
                                    />
                                ) : item.file.type.startsWith("video/") ? (
                                    <video
                                        src={item.preview}
                                        className="h-20 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-20 items-center justify-center">
                                        <FileText size={30} className="text-indigo-500" />
                                    </div>
                                )}

                                <p className="truncate px-2 py-1 text-xs text-gray-600">
                                    {item.file.name}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => handleRemoveAttachment(index)}
                                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-red-600"
                                    aria-label="Remove attachment"
                                >
                                    <X size={13} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Emoji picker */}
                {showEmojiPicker && (
                    <div className="absolute bottom-full left-3 z-30 mb-2">
                        <EmojiPicker
                            onEmojiClick={handleEmojiClick}
                            height={350}
                            width="min(320px, calc(100vw - 32px))"
                        />
                    </div>
                )}

                <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2 sm:gap-3"
                >
                    {/* Emoji button */}
                    <button
                        type="button"
                        onClick={() => setShowEmojiPicker((previous) => !previous)}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${showEmojiPicker
                            ? "bg-indigo-100 text-indigo-600"
                            : "text-gray-500 hover:bg-gray-100"
                            }`}
                        aria-label="Choose emoji"
                    >
                        <Smile size={21} />
                    </button>

                    {/* Attachment button */}
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={attachments.length >= 5}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100 disabled:opacity-40"
                        aria-label="Attach files"
                    >
                        <Paperclip size={21} />
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,.pdf,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                        onChange={handleFileSelection}
                        className="hidden"
                    />

                    {/* Message input */}
                    <input
                        type="text"
                        value={content}
                        onChange={(event) => handleTyping(event.target.value)}
                        onBlur={() => {
                            if (typingTimeoutRef.current) {
                                clearTimeout(typingTimeoutRef.current);
                            }

                            if (isTypingRef.current && socket) {
                                socket.emit("stop_typing", { conversationId });
                                isTypingRef.current = false;
                            }
                        }}
                        placeholder="Write a message..."
                        maxLength={5000}
                        className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:px-4"
                    />

                    {/* Send button */}
                    <button
                        type="submit"
                        disabled={(!content.trim() && !attachments.length) || sending}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Send message"
                    >
                        {sending ? (
                            <Loader2 size={19} className="animate-spin" />
                        ) : (
                            <Send size={19} />
                        )}
                    </button>
                </form>
            </div>

        </div>
    );
}