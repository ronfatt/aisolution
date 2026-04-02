import { endOfWeek, startOfWeek, subDays } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { generateWeeklyReflection } from "@/lib/ai";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";

export async function GET(request: NextRequest) {
  try {
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const since = subDays(new Date(), 7).toISOString();
    const [profileResult, checkInsResult, messagesResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase
        .from("daily_checkins")
        .select("*")
        .eq("user_id", user.id)
        .gte("created_at", since)
        .order("check_in_date", { ascending: true }),
      supabase
        .from("chat_messages")
        .select("*")
        .eq("user_id", user.id)
        .gte("created_at", since)
        .order("created_at", { ascending: true }),
    ]);

    const summary = await generateWeeklyReflection({
      profile: profileResult.data ?? null,
      checkIns: checkInsResult.data ?? [],
      recentMessages: messagesResult.data ?? [],
    });

    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 }).toISOString().slice(0, 10);
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 }).toISOString().slice(0, 10);

    const { error } = await supabase.from("weekly_reviews").upsert(
      {
        user_id: user.id,
        week_start: weekStart,
        week_end: weekEnd,
        summary,
        wins: summary.identified_strengths,
        triggers: summary.exceptions,
        next_steps: summary.next_steps,
      },
      { onConflict: "user_id,week_start,week_end" },
    );

    if (error) {
      throw new Error(error.message);
    }

    return applyCookies(NextResponse.json({ success: true, summary }));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate the weekly review.",
      },
      { status: 400 },
    );
  }
}
