import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database, Tables } from "@/types/database";

export async function ensureProfile(
  supabase: SupabaseClient<Database>,
  user: User,
): Promise<Tables<"profiles"> | null> {
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email ?? null,
        preferred_name:
          typeof user.user_metadata?.preferred_name === "string"
            ? user.user_metadata.preferred_name
            : null,
      },
      { onConflict: "id" },
    )
    .select()
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
