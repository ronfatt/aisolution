import { requireOnboardedUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ChatPanel } from "@/components/ChatPanel";

export default async function ChatPage() {
  const { supabase, user, profile } = await requireOnboardedUser();

  const { data: session } = await supabase
    .from("chat_sessions")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: messages } = session
    ? await supabase
        .from("chat_messages")
        .select("*")
        .eq("session_id", session.id)
        .order("created_at", { ascending: true })
    : { data: [] };

  return (
    <DashboardShell
      preferredName={profile?.preferred_name}
      email={user.email}
      isAdmin={profile?.role === "admin"}
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
            AI support guide
          </p>
          <h1 className="font-serif text-5xl">Small shifts, not big speeches.</h1>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted-foreground)]">
            SOLACE listens for strengths, exceptions, scaling, and practical next steps.
            If high-risk language appears, it will pause and switch to crisis support.
          </p>
        </div>

        <ChatPanel messages={messages ?? []} sessionId={session?.id ?? null} />
      </div>
    </DashboardShell>
  );
}
