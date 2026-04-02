import { requireOnboardedUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { WeeklyReviewCard } from "@/components/WeeklyReviewCard";

export default async function WeeklyReviewPage() {
  const { supabase, user, profile } = await requireOnboardedUser();

  const { data: reflections } = await supabase
    .from("weekly_reviews")
    .select("*")
    .eq("user_id", user.id)
    .order("week_start", { ascending: false })
    .limit(8);

  return (
    <DashboardShell
      preferredName={profile?.preferred_name}
      email={user.email}
      isAdmin={profile?.role === "admin"}
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
            Weekly review
          </p>
          <h1 className="font-serif text-5xl">A wider view of what is shifting.</h1>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted-foreground)]">
            Weekly reviews connect check-ins and conversations into a clear summary of
            strengths, exceptions, and next steps.
          </p>
        </div>

        <WeeklyReviewCard reflections={reflections ?? []} />
      </div>
    </DashboardShell>
  );
}
