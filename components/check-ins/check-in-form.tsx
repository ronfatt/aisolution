"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";

type CheckIn = {
  id: string;
  check_in_date: string;
  mood_score: number;
  stress_score: number;
  energy_score: number;
  wins: string | null;
  notes: string | null;
  next_step: string | null;
};

export function CheckInForm({ history }: { history: CheckIn[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [moodScore, setMoodScore] = useState(5);
  const [stressScore, setStressScore] = useState(5);
  const [energyScore, setEnergyScore] = useState(5);
  const [wins, setWins] = useState("");
  const [notes, setNotes] = useState("");
  const [nextStep, setNextStep] = useState("");

  function handleSubmit() {
    startTransition(async () => {
      setError(null);

      const response = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood_score: moodScore,
          stress_score: stressScore,
          energy_score: energyScore,
          wins,
          notes,
          next_step: nextStep,
        }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Unable to save check-in.");
        return;
      }

      setWins("");
      setNotes("");
      setNextStep("");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s check-in</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Mood</Label>
              <Input
                type="number"
                min={0}
                max={10}
                value={moodScore}
                onChange={(event) => setMoodScore(Number(event.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Stress</Label>
              <Input
                type="number"
                min={0}
                max={10}
                value={stressScore}
                onChange={(event) => setStressScore(Number(event.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Energy</Label>
              <Input
                type="number"
                min={0}
                max={10}
                value={energyScore}
                onChange={(event) => setEnergyScore(Number(event.target.value))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>What went a little better than expected?</Label>
            <Textarea value={wins} onChange={(event) => setWins(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>What feels most present right now?</Label>
            <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Small next step</Label>
            <Input value={nextStep} onChange={(event) => setNextStep(event.target.value)} />
          </div>

          {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}

          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Saving..." : "Save check-in"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent history</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {history.length === 0 ? (
            <p className="text-sm text-[color:var(--muted-foreground)]">
              Daily check-ins will appear here after you submit the first one.
            </p>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="rounded-[24px] border border-[color:var(--border)] bg-[color:var(--surface)]/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold">{formatDate(item.check_in_date)}</p>
                  <p className="text-xs text-[color:var(--muted-foreground)]">
                    Mood {item.mood_score}/10 • Stress {item.stress_score}/10 • Energy{" "}
                    {item.energy_score}/10
                  </p>
                </div>
                <div className="mt-3 space-y-2 text-sm leading-6 text-[color:var(--muted-foreground)]">
                  {item.wins ? <p>Win: {item.wins}</p> : null}
                  {item.notes ? <p>Notes: {item.notes}</p> : null}
                  {item.next_step ? <p>Next step: {item.next_step}</p> : null}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
