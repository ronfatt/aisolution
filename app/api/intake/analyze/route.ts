import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";
import { onboardingPayloadSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const payload = onboardingPayloadSchema.parse(await request.json());
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? null,
        preferred_name: payload.preferred_name,
        onboarding_completed: true,
      },
      { onConflict: "id" },
    );

    if (profileError) {
      throw new Error(profileError.message);
    }

    const { error: intakeError } = await supabase.from("user_intakes").upsert(
      {
        user_id: user.id,
        baseline_scale: payload.baseline_scale,
        support_scale: payload.support_scale,
        current_challenges: payload.current_challenges,
        goals: payload.goals,
        support_preferences: payload.support_preferences,
        coping_strategies: payload.coping_strategies,
        stressors: payload.stressors,
        emergency_contact_name: payload.emergency_contact_name || null,
        emergency_contact_phone: payload.emergency_contact_phone || null,
        risk_level: "low",
        summary: {
          support_preferences: payload.support_preferences,
          coping_strategies: payload.coping_strategies,
          stressors: payload.stressors,
        },
      },
      { onConflict: "user_id" },
    );

    if (intakeError) {
      throw new Error(intakeError.message);
    }

    return applyCookies(NextResponse.json({ success: true }));
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to save onboarding.",
      },
      { status: 400 },
    );
  }
}
