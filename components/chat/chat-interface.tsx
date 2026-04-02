"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, titleCase } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
  structured_response?: {
    phase: string;
    current_scale: number;
    target_state: string;
    identified_strengths: string[];
    exceptions: string[];
    next_steps: string[];
    risk_level: "low" | "moderate" | "high" | "crisis";
    show_crisis_screen: boolean;
  } | null;
};

export function ChatInterface({
  initialMessages,
  initialSessionId,
}: {
  initialMessages: Message[];
  initialSessionId?: string | null;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState(initialMessages);
  const [sessionId, setSessionId] = useState(initialSessionId ?? null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const latestStructured = useMemo(
    () =>
      [...messages]
        .reverse()
        .find((message) => message.role === "assistant" && message.structured_response)
        ?.structured_response ?? null,
    [messages],
  );

  function sendMessage() {
    if (!draft.trim()) {
      return;
    }

    const optimisticMessage: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: draft.trim(),
      created_at: new Date().toISOString(),
    };

    setMessages((current) => [...current, optimisticMessage]);
    setDraft("");

    startTransition(async () => {
      setError(null);

      const response = await fetch("/api/chat/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: optimisticMessage.content,
        }),
      });

      const result = (await response.json()) as {
        error?: string;
        sessionId?: string;
        assistantMessage?: Message;
        showCrisisScreen?: boolean;
      };

      if (!response.ok || !result.assistantMessage) {
        setError(result.error ?? "The guide could not respond right now.");
        setMessages((current) => current.filter((item) => item.id !== optimisticMessage.id));
        return;
      }

      const assistantMessage = result.assistantMessage;

      setSessionId(result.sessionId ?? null);
      setMessages((current) =>
        current
          .filter((item) => item.id !== optimisticMessage.id)
          .concat([
            {
              ...optimisticMessage,
              id: optimisticMessage.id.replace("temp", "user"),
            },
            assistantMessage,
          ]),
      );

      router.refresh();

      if (result.showCrisisScreen) {
        router.push(`/crisis?sessionId=${result.sessionId}`);
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <Card className="min-h-[40rem]">
        <CardHeader>
          <CardTitle>Support guide conversation</CardTitle>
        </CardHeader>
        <CardContent className="flex h-full flex-col gap-4">
          <div className="flex-1 space-y-4 overflow-y-auto rounded-[28px] bg-[color:var(--surface)]/60 p-4">
            {messages.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-[color:var(--border)] bg-white/70 p-5 text-sm leading-7 text-[color:var(--muted-foreground)]">
                Start with what feels hard today, what is already helping a
                little, or what a good enough next step might look like.
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[90%] rounded-[28px] px-4 py-3 ${
                    message.role === "user"
                      ? "ml-auto bg-[color:var(--primary)] text-white"
                      : "bg-white text-[color:var(--foreground)]"
                  }`}
                >
                  <div className="space-y-2">
                    <p className="text-sm leading-7">{message.content}</p>
                    <p
                      className={`text-xs ${
                        message.role === "user"
                          ? "text-white/70"
                          : "text-[color:var(--muted-foreground)]"
                      }`}
                    >
                      {formatDateTime(message.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <Textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Share what feels most important right now..."
              className="min-h-[120px]"
            />
            {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}
            <div className="flex justify-end">
              <Button onClick={sendMessage} disabled={isPending}>
                {isPending ? "Sending..." : "Send"}
                <SendHorizontal className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Latest structured guidance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {latestStructured ? (
            <>
              <div className="flex flex-wrap gap-2">
                <Badge>{titleCase(latestStructured.phase)}</Badge>
                <Badge className="bg-white text-[color:var(--foreground)] ring-1 ring-[color:var(--border)]">
                  Risk: {titleCase(latestStructured.risk_level)}
                </Badge>
              </div>

              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-foreground)]">
                  Current scale
                </p>
                <p className="font-serif text-4xl">{latestStructured.current_scale}/10</p>
                <p className="text-sm text-[color:var(--muted-foreground)]">
                  Target state: {latestStructured.target_state}
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold">Identified strengths</p>
                  <ul className="mt-2 space-y-2 text-sm leading-6 text-[color:var(--muted-foreground)]">
                    {latestStructured.identified_strengths.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold">Exceptions</p>
                  <ul className="mt-2 space-y-2 text-sm leading-6 text-[color:var(--muted-foreground)]">
                    {latestStructured.exceptions.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold">Next steps</p>
                  <ul className="mt-2 space-y-2 text-sm leading-6 text-[color:var(--muted-foreground)]">
                    {latestStructured.next_steps.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
              Once you chat with the guide, SOLACE will show the current phase,
              scale, strengths, exceptions, and next-step plan here.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
