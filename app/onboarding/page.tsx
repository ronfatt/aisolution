import { requireUser } from "@/lib/auth";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";

export default async function OnboardingPage() {
  const { supabase, user, profile } = await requireUser();

  const { data: intake } = await supabase
    .from("user_intakes")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-12">
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
          SOLACE onboarding
        </p>
        <h1 className="font-serif text-5xl text-[color:var(--foreground)]">
          Let&apos;s build a calm starting point.
        </h1>
        <p className="text-base leading-7 text-[color:var(--muted-foreground)]">
          This intake helps SOLACE keep future conversations grounded in your
          own goals, strengths, and boundaries.
        </p>
      </div>

      <OnboardingWizard
        initialData={{
          preferred_name: profile?.preferred_name,
          current_challenges: intake?.current_challenges,
          goals: intake?.goals,
          support_preferences: intake?.support_preferences,
          coping_strategies: intake?.coping_strategies,
          stressors: intake?.stressors,
          baseline_scale: intake?.baseline_scale,
          support_scale: intake?.support_scale,
          emergency_contact_name: intake?.emergency_contact_name,
          emergency_contact_phone: intake?.emergency_contact_phone,
        }}
      />
    </main>
  );
}
