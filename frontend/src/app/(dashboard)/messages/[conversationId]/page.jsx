
"use client";

import MessagesLayout from "@/components/chat/MessagesLayout";
import { useParams } from "next/navigation";


export default function ConversationPage() {
  const params = useParams();
  const conversationId = params.conversationId;

  if (!conversationId) return null;

  return (
    <MessagesLayout conversationId={conversationId} />
  );
}
