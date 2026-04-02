import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { generateSupportReply, solaceStructuredResponseSchema } from "@/lib/ai";
import { createCrisisResponse, riskReasonFromResponse } from "@/lib/risk";
import { enforceChatRateLimit } from "@/lib/rate-limit";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";
import { chatPayloadSchema } from "@/lib/validation";
import type { Tables } from "@/types/database";

async function getOrCreateSession(
  userId: string,
  requestedSessionId: string | undefined,
  supabase: Awaited<ReturnType<typeof createRouteHandlerSupabaseClient>>["supabase"],
  openingMessage: string,
) {
  if (requestedSessionId) {
    const { data: existing } = await supabase
      .from("chat_sessions")
      .select("*")
      .eq("id", requestedSessionId)
      .eq("user_id", userId)
      .maybeSingle();

    if (existing) {
      return existing;
    }
  }

  const { data: active } = await supabase
    .from("chat_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (active) {
    return active;
  }

  const { data: created, error } = await supabase
    .from("chat_sessions")
    .insert({
      user_id: userId,
      title: openingMessage.slice(0, 72),
      status: "active",
      last_message_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return created;
}

async function maybeCreateActionPlans(params: {
  supabase: Awaited<ReturnType<typeof createRouteHandlerSupabaseClient>>["supabase"];
  userId: string;
  sessionId: string;
  nextSteps: string[];
  currentScale: number;
  targetState: string;
}) {
  if (!params.nextSteps.length) {
    return;
  }

  const { data: existing } = await params.supabase
    .from("action_plans")
    .select("title")
    .eq("user_id", params.userId)
    .eq("source_session_id", params.sessionId)
    .in("status", ["suggested", "active"]);

  const existingTitles = new Set(
    (existing ?? []).map((plan) => plan.title.trim().toLowerCase()),
  );

  const freshSteps = params.nextSteps
    .map((step) => step.trim())
    .filter(Boolean)
    .filter((step) => !existingTitles.has(step.toLowerCase()))
    .slice(0, 3);

  if (!freshSteps.length) {
    return;
  }

  const { error } = await params.supabase.from("action_plans").insert(
    freshSteps.map((step) => ({
      user_id: params.userId,
      source_session_id: params.sessionId,
      title: step,
      current_scale: params.currentScale,
      target_state: params.targetState,
      status: "suggested" as const,
    })),
  );

  if (error) {
    throw new Error(error.message);
  }
}

async function createRiskFlag(params: {
  userId: string;
  sessionId: string;
  messageId: string;
  reason: string;
  severity: "moderate" | "high" | "crisis";
  showCrisisScreen: boolean;
  triggeredKeywords: string[];
}) {
  const admin = createAdminSupabaseClient();

  await admin.from("risk_flags").insert({
    user_id: params.userId,
    session_id: params.sessionId,
    message_id: params.messageId,
    reason: params.reason,
    severity: params.severity,
    source: "chat",
    show_crisis_screen: params.showCrisisScreen,
    triggered_keywords: params.triggeredKeywords,
  });
}

export async function POST(request: NextRequest) {
  try {
    const payload = chatPayloadSchema.parse(await request.json());
    const routeClient = createRouteHandlerSupabaseClient(request);
    const { supabase, applyCookies } = routeClient;
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rateLimit = await enforceChatRateLimit(supabase, user.id);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many messages in a short window. Please wait about ${rateLimit.resetInMinutes} minutes.`,
        },
        { status: 429 },
      );
    }

    const [profileResult, intakeResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("user_intakes").select("*").eq("user_id", user.id).maybeSingle(),
    ]);

    const session = await getOrCreateSession(
      user.id,
      payload.sessionId,
      supabase,
      payload.message,
    );

    const historyResult = await supabase
      .from("chat_messages")
      .select("*")
      .eq("session_id", session.id)
      .order("created_at", { ascending: true })
      .limit(12);

    const { data: userMessage, error: userMessageError } = await supabase
      .from("chat_messages")
      .insert({
        session_id: session.id,
        user_id: user.id,
        role: "user",
        content: payload.message,
      })
      .select("*")
      .single();

    if (userMessageError) {
      throw new Error(userMessageError.message);
    }

    const reply = await generateSupportReply({
      latestMessage: payload.message,
      history: (historyResult.data ?? []).map((message) => ({
        role: message.role,
        content: message.content,
      })),
      profile: profileResult.data ?? null,
      intake: intakeResult.data ?? null,
    });

    const structured = solaceStructuredResponseSchema.parse(
      reply.structured ?? createCrisisResponse(),
    );

    const { data: assistantMessage, error: assistantMessageError } = await supabase
      .from("chat_messages")
      .insert({
        session_id: session.id,
        user_id: user.id,
        role: "assistant",
        content: structured.reflection,
        structured_payload: structured,
      })
      .select("*")
      .single();

    if (assistantMessageError) {
      throw new Error(assistantMessageError.message);
    }

    const nextSessionState: Partial<Tables<"chat_sessions">> = {
      current_scale: structured.current_scale,
      target_state: structured.target_state,
      risk_level: structured.risk_level,
      show_crisis_screen: structured.show_crisis_screen,
      last_message_at: new Date().toISOString(),
      status: structured.show_crisis_screen ? "crisis_redirected" : "active",
    };

    const { error: sessionUpdateError } = await supabase
      .from("chat_sessions")
      .update(nextSessionState)
      .eq("id", session.id)
      .eq("user_id", user.id);

    if (sessionUpdateError) {
      throw new Error(sessionUpdateError.message);
    }

    if (!structured.show_crisis_screen) {
      await maybeCreateActionPlans({
        supabase,
        userId: user.id,
        sessionId: session.id,
        nextSteps: structured.next_steps,
        currentScale: structured.current_scale,
        targetState: structured.target_state,
      });
    } else {
      await createRiskFlag({
        userId: user.id,
        sessionId: session.id,
        messageId: userMessage.id,
        reason: riskReasonFromResponse(structured),
        severity:
          structured.risk_level === "crisis"
            ? "crisis"
            : structured.risk_level === "high"
              ? "high"
              : "moderate",
        showCrisisScreen: structured.show_crisis_screen,
        triggeredKeywords: reply.matchedPatterns,
      });
    }

    return applyCookies(
      NextResponse.json({
        sessionId: session.id,
        assistantMessage: {
          ...assistantMessage,
          structured_response: structured,
        },
        showCrisisScreen: structured.show_crisis_screen,
      }),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to send message right now.",
      },
      { status: 400 },
    );
  }
}
