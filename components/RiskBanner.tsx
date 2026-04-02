import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function RiskBanner({
  riskLevel,
  showCrisisScreen,
}: {
  riskLevel?: "low" | "moderate" | "high" | "crisis" | null;
  showCrisisScreen?: boolean | null;
}) {
  if (!riskLevel || riskLevel === "low") {
    return null;
  }

  return (
    <Alert className="border-[color:var(--danger)]/30 bg-[#fff7f8]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 text-[color:var(--danger)]" />
          <div className="space-y-1">
            <p className="font-semibold text-[color:var(--foreground)]">
              Elevated support risk detected
            </p>
            <p className="text-sm text-[color:var(--muted-foreground)]">
              SOLACE will keep conversation boundaries tight and may redirect to
              crisis support if language suggests immediate danger.
            </p>
          </div>
        </div>
        {showCrisisScreen ? (
          <Link href="/crisis">
            <Button variant="danger" size="sm">
              Open crisis guidance
            </Button>
          </Link>
        ) : null}
      </div>
    </Alert>
  );
}
