import { WeeklyReflectionPanel } from "@/components/weekly/weekly-reflection-panel";
import { solaceStructuredResponseSchema } from "@/lib/ai/schema";
import type { Tables } from "@/types/database";

export function WeeklyReviewCard({
  reflections,
}: {
  reflections: Tables<"weekly_reviews">[];
}) {
  return (
    <WeeklyReflectionPanel
      reflections={reflections.map((reflection) => ({
        ...reflection,
        summary: solaceStructuredResponseSchema.parse(reflection.summary),
      }))}
    />
  );
}
