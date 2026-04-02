import Link from "next/link";
import { requireOnboardedUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { ActionPlanCard } from "@/components/ActionPlanCard";
import { RiskBanner } from "@/components/RiskBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const { supabase, user, profile } = await requireOnboardedUser();

  const [latestCheckIn, latestReflection, plans, session] = await Promise.all([
    supabase
      .from("daily_checkins")
      .select("*")
      .eq("user_id", user.id)
      .order("check_in_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("weekly_reviews")
      .select("*")
      .eq("user_id", user.id)
      .order("week_start", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("action_plans")
      .select("*")
      .eq("user_id", user.id)
      .neq("status", "completed")
      .order("updated_at", { ascending: false })
      .limit(3),
    supabase
      .from("chat_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <DashboardShell
      preferredName={profile?.preferred_name}
      email={user.email}
      isAdmin={profile?.role === "admin"}
    >
      <div className="space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
            Dashboard
          </p>
          <h1 className="font-serif text-5xl text-[color:var(--foreground)]">
            Welcome back, {profile?.preferred_name ?? user.email?.split("@")[0]}
          </h1>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted-foreground)]">
            Start with the smallest shift that would make today feel more doable.
          </p>
        </div>

        <Link href="/chat">
          <Button>Open support guide</Button>
        </Link>
        </div>

        <RiskBanner
          riskLevel={session.data?.risk_level ?? null}
          showCrisisScreen={session.data?.show_crisis_screen ?? null}
        />

        <div className="grid gap-4 md:grid-cols-3">
          <SummaryCard
            label="Current scale"
            value={
              session.data?.current_scale !== null &&
              session.data?.current_scale !== undefined
                ? `${session.data.current_scale}/10`
                : "Not set"
            }
            hint="Updated from your latest support conversation."
          />
          <SummaryCard
            label="Latest check-in"
            value={
              latestCheckIn.data ? `${latestCheckIn.data.mood_score}/10` : "No entry"
            }
            hint="Today’s mood score from your daily reflection."
          />
          <SummaryCard
            label="Action plans"
            value={`${plans.data?.length ?? 0}`}
            hint="Small next steps captured from recent support sessions."
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>Next best actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {plans.data?.length ? (
                plans.data.map((plan) => <ActionPlanCard key={plan.id} plan={plan} />)
              ) : (
                <p className="text-sm text-[color:var(--muted-foreground)]">
                  Your next steps will appear here after a support guide session.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Latest reflection snapshot</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {latestReflection.data ? (
                <>
                  <p className="text-sm uppercase tracking-[0.24em] text-[color:var(--muted-foreground)]">
                    Week of {formatDate(latestReflection.data.week_start)}
                  </p>
                  <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
                    {String(
                      (latestReflection.data.summary as { reflection?: string })
                        .reflection ?? "Reflection available in the weekly review section.",
                    )}
                  </p>
                </>
              ) : (
                <p className="text-sm text-[color:var(--muted-foreground)]">
                  Generate a weekly reflection once a few conversations and check-ins are in place.
                </p>
              )}

              <div className="pt-2">
                <Link href="/weekly-review">
                  <Button variant="secondary">Open weekly review</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
