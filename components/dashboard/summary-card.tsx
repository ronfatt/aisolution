import { Card, CardContent } from "@/components/ui/card";

export function SummaryCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card className="h-full">
      <CardContent className="space-y-2 p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-foreground)]">
          {label}
        </p>
        <p className="font-serif text-4xl text-[color:var(--foreground)]">
          {value}
        </p>
        <p className="text-sm leading-6 text-[color:var(--muted-foreground)]">
          {hint}
        </p>
      </CardContent>
    </Card>
  );
}
