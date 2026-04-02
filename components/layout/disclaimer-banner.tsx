import { AlertTriangle } from "lucide-react";
import { disclaimerText } from "@/lib/constants";

export function DisclaimerBanner() {
  return (
    <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)]/80 px-4 py-3 text-sm text-[color:var(--muted-foreground)]">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--primary)]" />
        <p>{disclaimerText}</p>
      </div>
    </div>
  );
}
