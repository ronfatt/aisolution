import { NextRequest, NextResponse } from "next/server";
import { authPayloadSchema } from "@/lib/validation";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";
import { ensureProfile } from "@/lib/profiles";
import { getPublicEnv } from "@/lib/env";

export async function POST(request: NextRequest) {
  try {
    const payload = authPayloadSchema.parse(await request.json());
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);
    const env = getPublicEnv();

    const { data, error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        emailRedirectTo: `${env.NEXT_PUBLIC_SITE_URL}/login`,
        data: {
          preferred_name: payload.preferred_name,
        },
      },
    });

    if (error) {
      return applyCookies(
        NextResponse.json({ error: error.message }, { status: 400 }),
      );
    }

    if (data.user) {
      await ensureProfile(supabase, data.user);
    }

    return applyCookies(
      NextResponse.json({
        success: true,
        requiresEmailConfirmation: !data.session,
      }),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create the account.",
      },
      { status: 400 },
    );
  }
}
