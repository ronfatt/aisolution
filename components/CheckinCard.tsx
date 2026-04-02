import { CheckInForm } from "@/components/check-ins/check-in-form";
import type { Tables } from "@/types/database";

export function CheckinCard({
  history,
}: {
  history: Tables<"daily_checkins">[];
}) {
  return <CheckInForm history={history} />;
}
