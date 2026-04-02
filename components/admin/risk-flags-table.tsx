"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

type RiskFlag = {
  id: string;
  created_at: string;
  reason: string;
  severity: "low" | "moderate" | "high" | "crisis";
  status: "open" | "reviewed" | "escalated";
  source: string;
  triggered_keywords: string[] | null;
  user_id: string;
};

export function RiskFlagsTable({ flags }: { flags: RiskFlag[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateFlag(flagId: string, status: RiskFlag["status"]) {
    startTransition(async () => {
      setError(null);

      const response = await fetch(`/api/admin/risk-flags/${flagId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Unable to update risk flag.");
        return;
      }

      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Risk flag queue</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}

        {flags.length === 0 ? (
          <p className="text-sm text-[color:var(--muted-foreground)]">
            No open risk flags right now.
          </p>
        ) : (
          flags.map((flag) => (
            <div
              key={flag.id}
              className="rounded-[24px] border border-[color:var(--border)] bg-[color:var(--surface)]/70 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                  <p className="font-semibold">
                    {flag.severity.toUpperCase()} • {flag.source}
                  </p>
                  <p className="text-sm leading-6 text-[color:var(--muted-foreground)]">
                    {flag.reason}
                  </p>
                  <p className="text-xs text-[color:var(--muted-foreground)]">
                    User {flag.user_id} • {formatDateTime(flag.created_at)}
                  </p>
                  {flag.triggered_keywords?.length ? (
                    <p className="text-xs text-[color:var(--muted-foreground)]">
                      Keywords: {flag.triggered_keywords.join(", ")}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={isPending}
                    onClick={() => updateFlag(flag.id, "reviewed")}
                  >
                    Mark reviewed
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={isPending}
                    onClick={() => updateFlag(flag.id, "escalated")}
                  >
                    Escalate
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
