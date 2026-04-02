import { requireOnboardedUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CoachBookingForm } from "@/components/coach/coach-booking-form";

export default async function SupportPage() {
  const { supabase, user, profile } = await requireOnboardedUser();

  const { data: requests } = await supabase
    .from("coach_bookings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <DashboardShell
      preferredName={profile?.preferred_name}
      email={user.email}
      isAdmin={profile?.role === "admin"}
    >
      <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
            Human support
          </p>
          <h1 className="font-serif text-5xl">Ask for human follow-up when it would help.</h1>
          <p className="max-w-2xl text-base leading-7 text-[color:var(--muted-foreground)]">
            Use this request form to book a coach follow-up without turning the platform
            into a clinical service.
          </p>
        </div>

        <CoachBookingForm requests={requests ?? []} />
      </div>
    </DashboardShell>
  );
}
