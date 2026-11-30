
"use client";

import { useParams } from "next/navigation";
import MessagesLayout from "@/components/chat/MessagesLayout";

export default function ConversationPage() {
  const params = useParams();
  const conversationId = params.conversationId;

  if (!conversationId) return null;

  return (
    <MessagesLayout conversationId={conversationId} />
  );
}
