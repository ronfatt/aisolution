"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

type Reflection = {
  id: string;
  week_start: string;
  week_end: string;
  summary: {
    reflection: string;
    phase: string;
    current_scale: number;
    target_state: string;
    identified_strengths: string[];
    exceptions: string[];
    next_steps: string[];
    risk_level: "low" | "moderate" | "high" | "crisis";
    show_crisis_screen: boolean;
  };
};

export function WeeklyReflectionPanel({
  reflections,
}: {
  reflections: Reflection[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function generate() {
    startTransition(async () => {
      setError(null);

      const response = await fetch("/api/weekly-review");

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Unable to generate reflection.");
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Weekly reflection generator</CardTitle>
            <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
              Pulls the last week of check-ins and support messages into a
              structured, solution-focused summary.
            </p>
          </div>
          <Button onClick={generate} disabled={isPending}>
            {isPending ? "Generating..." : "Generate latest reflection"}
          </Button>
        </CardHeader>
      </Card>

      {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}

      <div className="grid gap-5">
        {reflections.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-[color:var(--muted-foreground)]">
              No weekly reflections yet. Generate one after a few check-ins or
              support conversations exist.
            </CardContent>
          </Card>
        ) : (
          reflections.map((reflection) => (
            <Card key={reflection.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-3">
                  <CardTitle className="text-2xl">
                    Week of {formatDate(reflection.week_start)}
                  </CardTitle>
                  <Badge>{reflection.summary.phase}</Badge>
                  <Badge className="bg-white text-[color:var(--foreground)] ring-1 ring-[color:var(--border)]">
                    Risk {reflection.summary.risk_level}
                  </Badge>
                </div>
                <p className="text-sm text-[color:var(--muted-foreground)]">
                  {formatDate(reflection.week_start)} to {formatDate(reflection.week_end)}
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
                  {reflection.summary.reflection}
                </p>
                <div className="grid gap-5 md:grid-cols-3">
                  <div>
                    <p className="text-sm font-semibold">Strengths</p>
                    <ul className="mt-2 space-y-2 text-sm text-[color:var(--muted-foreground)]">
                      {reflection.summary.identified_strengths.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Exceptions</p>
                    <ul className="mt-2 space-y-2 text-sm text-[color:var(--muted-foreground)]">
                      {reflection.summary.exceptions.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Next steps</p>
                    <ul className="mt-2 space-y-2 text-sm text-[color:var(--muted-foreground)]">
                      {reflection.summary.next_steps.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
