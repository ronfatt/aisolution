import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Tables } from "@/types/database";

export function ActionPlanCard({
  plan,
}: {
  plan: Tables<"action_plans">;
}) {
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-[color:var(--foreground)]">{plan.title}</p>
          <Badge>{plan.status}</Badge>
        </div>
        {plan.target_state ? (
          <p className="text-sm leading-6 text-[color:var(--muted-foreground)]">
            Target state: {plan.target_state}
          </p>
        ) : null}
        {plan.current_scale !== null ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">
            Current scale {plan.current_scale}/10
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
