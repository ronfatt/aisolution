import { NextRequest, NextResponse } from "next/server";
import { actionPlanUpdatePayloadSchema } from "@/lib/validation";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ planId: string }> },
) {
  try {
    const { planId } = await params;
    const payload = actionPlanUpdatePayloadSchema.parse(await request.json());
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { error } = await supabase
      .from("action_plans")
      .update({ status: payload.status })
      .eq("id", planId)
      .eq("user_id", user.id);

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
            : "Unable to update the action plan.",
      },
      { status: 400 },
    );
  }
}
