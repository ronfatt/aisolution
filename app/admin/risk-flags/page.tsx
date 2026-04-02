import { requireAdmin } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { RiskFlagsTable } from "@/components/admin/risk-flags-table";

export default async function RiskFlagsPage() {
  const { supabase, user, profile } = await requireAdmin();

  const { data: flags } = await supabase
    .from("risk_flags")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <DashboardShell
      preferredName={profile?.preferred_name}
      email={user.email}
      isAdmin
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
            Admin
          </p>
          <h1 className="font-serif text-5xl">Risk flags</h1>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted-foreground)]">
            Review elevated cases, mark them reviewed, or escalate them for human follow-up.
          </p>
        </div>

        <RiskFlagsTable flags={flags ?? []} />
      </div>
    </DashboardShell>
  );
}
