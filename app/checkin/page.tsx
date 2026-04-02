import { requireOnboardedUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CheckinCard } from "@/components/CheckinCard";

export default async function CheckinPage() {
  const { supabase, user, profile } = await requireOnboardedUser();

  const { data: history } = await supabase
    .from("daily_checkins")
    .select("*")
    .eq("user_id", user.id)
    .order("check_in_date", { ascending: false })
    .limit(10);

  return (
    <DashboardShell
      preferredName={profile?.preferred_name}
      email={user.email}
      isAdmin={profile?.role === "admin"}
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
            Daily check-in
          </p>
          <h1 className="font-serif text-5xl">Notice the shape of the day.</h1>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted-foreground)]">
            Quick entries help SOLACE spot patterns, exceptions, and the next small step.
          </p>
        </div>

        <CheckinCard history={history ?? []} />
      </div>
    </DashboardShell>
  );
}
