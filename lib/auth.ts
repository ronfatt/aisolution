import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/profiles";
import type { Tables } from "@/types/database";

export async function getUserContext() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, profile: null as Tables<"profiles"> | null };
  }

  const profile =
    (await ensureProfile(supabase, user)) ??
    ((await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()).data ?? null);

  return { supabase, user, profile };
}

export async function requireUser() {
  const context = await getUserContext();

  if (!context.user) {
    redirect("/login");
  }

  return context;
}

export async function requireOnboardedUser() {
  const context = await requireUser();

  if (!context.profile?.onboarding_completed) {
    redirect("/onboarding");
  }

  return context;
}

export async function requireAdmin() {
  const context = await requireUser();

  if (context.profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return context;
}
