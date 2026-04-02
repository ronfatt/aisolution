import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerSupabaseClient } from "@/lib/supabase/route";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { riskFlagUpdatePayloadSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ riskFlagId: string }> },
) {
  try {
    const { riskFlagId } = await params;
    const payload = riskFlagUpdatePayloadSchema.parse(await request.json());
    const { supabase, applyCookies } = createRouteHandlerSupabaseClient(request);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const admin = createAdminSupabaseClient();
    const { error } = await admin
      .from("risk_flags")
      .update({
        status: payload.status,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", riskFlagId);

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
            : "Unable to update the risk flag.",
      },
      { status: 400 },
    );
  }
}
