import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";
import { coachBookingPayloadSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const payload = coachBookingPayloadSchema.parse(await request.json());
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase.from("coach_bookings").insert({
      user_id: user.id,
      preferred_day: payload.preferred_day,
      preferred_time: payload.preferred_time,
      timezone: payload.timezone,
      contact_preference: payload.contact_preference,
      context_notes: payload.context_notes || null,
    });

    if (error) {
      throw new Error(error.message);
    }

    return applyCookies(NextResponse.json({ success: true }));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to submit coach request.",
      },
      { status: 400 },
    );
  }
}
