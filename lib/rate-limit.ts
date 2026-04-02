import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const WINDOW_MINUTES = 10;
const MAX_MESSAGES_PER_WINDOW = 12;

export async function enforceChatRateLimit(
  supabase: SupabaseClient<Database>,
  userId: string,
) {
  const windowStart = new Date(
    Date.now() - WINDOW_MINUTES * 60 * 1000,
  ).toISOString();

  const { count, error } = await supabase
    .from("chat_messages")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("role", "user")
    .gte("created_at", windowStart);

  if (error) {
    throw new Error(error.message);
  }

  const used = count ?? 0;

  return {
    allowed: used < MAX_MESSAGES_PER_WINDOW,
    remaining: Math.max(0, MAX_MESSAGES_PER_WINDOW - used),
    resetInMinutes: WINDOW_MINUTES,
  };
}
