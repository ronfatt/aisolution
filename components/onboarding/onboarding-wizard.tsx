"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { splitLines } from "@/lib/utils";

type OnboardingInitialData = {
  preferred_name?: string | null;
  current_challenges?: string | null;
  goals?: string | null;
  support_preferences?: string[] | null;
  coping_strategies?: string[] | null;
  stressors?: string[] | null;
  baseline_scale?: number | null;
  support_scale?: number | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
};

export function OnboardingWizard({
  initialData,
}: {
  initialData: OnboardingInitialData;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [preferredName, setPreferredName] = useState(initialData.preferred_name ?? "");
  const [currentChallenges, setCurrentChallenges] = useState(
    initialData.current_challenges ?? "",
  );
  const [goals, setGoals] = useState(initialData.goals ?? "");
  const [supportPreferences, setSupportPreferences] = useState(
    initialData.support_preferences?.join("\n") ?? "",
  );
  const [copingStrategies, setCopingStrategies] = useState(
    initialData.coping_strategies?.join("\n") ?? "",
  );
  const [stressors, setStressors] = useState(initialData.stressors?.join("\n") ?? "");
  const [baselineScale, setBaselineScale] = useState(initialData.baseline_scale ?? 4);
  const [supportScale, setSupportScale] = useState(initialData.support_scale ?? 7);
  const [emergencyContactName, setEmergencyContactName] = useState(
    initialData.emergency_contact_name ?? "",
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    initialData.emergency_contact_phone ?? "",
  );
  const [accepted, setAccepted] = useState(false);

  const steps = useMemo(
    () => [
      {
        title: "Start with your preferred future",
        description:
          "Tell SOLACE how you’d like support to feel and how things are for you today.",
        content: (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="preferred_name">Preferred name</Label>
              <Input
                id="preferred_name"
                value={preferredName}
                onChange={(event) => setPreferredName(event.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="baseline_scale">Where are you today on a 0-10 scale?</Label>
                <Input
                  id="baseline_scale"
                  type="number"
                  min={0}
                  max={10}
                  value={baselineScale}
                  onChange={(event) => setBaselineScale(Number(event.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="support_scale">What would feel like a good near-term shift?</Label>
                <Input
                  id="support_scale"
                  type="number"
                  min={0}
                  max={10}
                  value={supportScale}
                  onChange={(event) => setSupportScale(Number(event.target.value))}
                />
              </div>
            </div>
          </div>
        ),
      },
      {
        title: "Name the situation and what you want instead",
        description:
          "Keep it practical. SOLACE will use this to orient future conversations.",
        content: (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="current_challenges">What feels hard right now?</Label>
              <Textarea
                id="current_challenges"
                value={currentChallenges}
                onChange={(event) => setCurrentChallenges(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goals">What would you like support to help you move toward?</Label>
              <Textarea
                id="goals"
                value={goals}
                onChange={(event) => setGoals(event.target.value)}
              />
            </div>
          </div>
        ),
      },
      {
        title: "Spot strengths, supports, and exceptions",
        description:
          "Use one short line per item so SOLACE can pull them into the guide flow.",
        content: (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="support_preferences">
                What kind of support helps you most?
              </Label>
              <Textarea
                id="support_preferences"
                value={supportPreferences}
                onChange={(event) => setSupportPreferences(event.target.value)}
                placeholder="One line per preference"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="coping_strategies">What already helps, even a little?</Label>
              <Textarea
                id="coping_strategies"
                value={copingStrategies}
                onChange={(event) => setCopingStrategies(event.target.value)}
                placeholder="One line per strategy"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stressors">What tends to intensify the problem?</Label>
              <Textarea
                id="stressors"
                value={stressors}
                onChange={(event) => setStressors(event.target.value)}
                placeholder="One line per stressor"
              />
            </div>
          </div>
        ),
      },
      {
        title: "Safety and support boundaries",
        description:
          "SOLACE is emotional support only. It is not diagnosis, treatment, or emergency care.",
        content: (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="emergency_contact_name">Trusted support person</Label>
                <Input
                  id="emergency_contact_name"
                  value={emergencyContactName}
                  onChange={(event) => setEmergencyContactName(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergency_contact_phone">Phone or contact detail</Label>
                <Input
                  id="emergency_contact_phone"
                  value={emergencyContactPhone}
                  onChange={(event) => setEmergencyContactPhone(event.target.value)}
                />
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 text-sm text-[color:var(--muted-foreground)]">
              <input
                type="checkbox"
                className="mt-1"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
              />
              <span>
                I understand SOLACE offers solution-focused emotional support
                and crisis redirection, not diagnosis, medication advice, or
                emergency care.
              </span>
            </label>
          </div>
        ),
      },
    ],
    [
      accepted,
      baselineScale,
      copingStrategies,
      currentChallenges,
      emergencyContactName,
      emergencyContactPhone,
      goals,
      preferredName,
      stressors,
      supportPreferences,
      supportScale,
    ],
  );

  function submit() {
    startTransition(async () => {
      setError(null);

      const response = await fetch("/api/intake/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferred_name: preferredName,
          current_challenges: currentChallenges,
          goals,
          support_preferences: splitLines(supportPreferences),
          coping_strategies: splitLines(copingStrategies),
          stressors: splitLines(stressors),
          baseline_scale: baselineScale,
          support_scale: supportScale,
          emergency_contact_name: emergencyContactName,
          emergency_contact_phone: emergencyContactPhone,
          disclaimer_accepted: accepted,
        }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Unable to save onboarding.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  }

  const currentStep = steps[step];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--muted-foreground)]">
          Intake
        </p>
        <Progress value={((step + 1) / steps.length) * 100} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{currentStep.title}</CardTitle>
          <CardDescription>{currentStep.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentStep.content}

          {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Button
              variant="secondary"
              disabled={step === 0 || isPending}
              onClick={() => setStep((value) => Math.max(0, value - 1))}
            >
              Back
            </Button>
            {step === steps.length - 1 ? (
              <Button disabled={isPending} onClick={submit}>
                {isPending ? "Saving..." : "Finish onboarding"}
              </Button>
            ) : (
              <Button onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))}>
                Continue
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
