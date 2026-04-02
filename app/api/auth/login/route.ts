import { NextRequest, NextResponse } from "next/server";
import { authPayloadSchema } from "@/lib/validation";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";
import { ensureProfile } from "@/lib/profiles";

export async function POST(request: NextRequest) {
  try {
    const payload = authPayloadSchema.pick({
      email: true,
      password: true,
    }).parse(await request.json());
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);

    const { error } = await supabase.auth.signInWithPassword(payload);

    if (error) {
      return applyCookies(
        NextResponse.json({ error: error.message }, { status: 400 }),
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await ensureProfile(supabase, user);
    }

    return applyCookies(NextResponse.json({ success: true }));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to log in right now.",
      },
      { status: 400 },
    );
  }
}
