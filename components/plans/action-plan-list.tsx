"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Plan = {
  id: string;
  title: string;
  description: string | null;
  status: "suggested" | "active" | "completed" | "skipped";
  due_date: string | null;
};

const actions = ["active", "completed", "skipped"] as const;

export function ActionPlanList({ plans }: { plans: Plan[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function updatePlan(planId: string, status: (typeof actions)[number]) {
    startTransition(async () => {
      setError(null);

      const response = await fetch(`/api/action-plans/${planId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Unable to update plan.");
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}

      {plans.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-[color:var(--muted-foreground)]">
            Action plans generated from chat will appear here.
          </CardContent>
        </Card>
      ) : (
        plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <CardTitle className="text-2xl">{plan.title}</CardTitle>
                <Badge>{plan.status}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {actions.map((status) => (
                  <Button
                    key={status}
                    variant={status === "completed" ? "default" : "secondary"}
                    size="sm"
                    onClick={() => updatePlan(plan.id, status)}
                    disabled={isPending}
                  >
                    Mark {status}
                  </Button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {plan.description ? (
                <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
                  {plan.description}
                </p>
              ) : null}
              {plan.due_date ? (
                <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">
                  Suggested by {plan.due_date}
                </p>
              ) : null}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
