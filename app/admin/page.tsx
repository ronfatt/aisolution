import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminPage() {
  const { supabase, user, profile } = await requireAdmin();

  const { count } = await supabase
    .from("risk_flags")
    .select("*", { count: "exact", head: true })
    .eq("status", "open");

  return (
    <DashboardShell
      preferredName={profile?.preferred_name}
      email={user.email}
      isAdmin
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
            Admin dashboard
          </p>
          <h1 className="font-serif text-5xl text-[color:var(--foreground)]">
            Safety operations
          </h1>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted-foreground)]">
            Review current risk activity and open the detailed flag queue from here.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Open risk flags</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-serif text-5xl">{count ?? 0}</p>
            <Link href="/admin/risk-flags">
              <Button>Open risk flag queue</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
