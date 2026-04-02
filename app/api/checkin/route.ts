import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";
import { checkInPayloadSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const payload = checkInPayloadSchema.parse(await request.json());
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase.from("daily_checkins").upsert(
      {
        user_id: user.id,
        check_in_date: new Date().toISOString().slice(0, 10),
        mood_score: payload.mood_score,
        stress_score: payload.stress_score,
        energy_score: payload.energy_score,
        sleep_score: null,
        wins: payload.wins || null,
        notes: payload.notes || null,
        next_step: payload.next_step || null,
      },
      { onConflict: "user_id,check_in_date" },
    );

    if (error) {
      throw new Error(error.message);
    }

    return applyCookies(NextResponse.json({ success: true }));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to save check-in.",
      },
      { status: 400 },
    );
  }
}
