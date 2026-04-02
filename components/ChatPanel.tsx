import { ChatInterface } from "@/components/chat/chat-interface";
import { solaceStructuredResponseSchema } from "@/lib/ai/schema";
import type { Tables } from "@/types/database";

export function ChatPanel({
  messages,
  sessionId,
}: {
  messages: Tables<"chat_messages">[];
  sessionId?: string | null;
}) {
  return (
    <ChatInterface
      initialMessages={messages.map((message) => ({
        ...message,
        structured_response: message.structured_payload
          ? solaceStructuredResponseSchema.parse(message.structured_payload)
          : null,
      }))}
      initialSessionId={sessionId ?? null}
    />
  );
}
