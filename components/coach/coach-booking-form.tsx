"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Booking = {
  id: string;
  preferred_day: string;
  preferred_time: string;
  timezone: string;
  contact_preference: string;
  context_notes: string | null;
  status: string;
  created_at: string;
};

export function CoachBookingForm({ requests }: { requests: Booking[] }) {
  const router = useRouter();
  const guessedTimezone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    [],
  );
  const [preferredDay, setPreferredDay] = useState("Weekdays");
  const [preferredTime, setPreferredTime] = useState("Late afternoon");
  const [timezone, setTimezone] = useState(guessedTimezone);
  const [contactPreference, setContactPreference] = useState("Email");
  const [contextNotes, setContextNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit() {
    startTransition(async () => {
      setError(null);

      const response = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferred_day: preferredDay,
          preferred_time: preferredTime,
          timezone,
          contact_preference: contactPreference,
          context_notes: contextNotes,
        }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Unable to save booking request.");
        return;
      }

      setContextNotes("");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <CardHeader>
          <CardTitle>Request a human coach</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>Preferred day</Label>
            <Select value={preferredDay} onChange={(event) => setPreferredDay(event.target.value)}>
              <option>Weekdays</option>
              <option>Weekends</option>
              <option>Flexible</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Preferred time</Label>
            <Select value={preferredTime} onChange={(event) => setPreferredTime(event.target.value)}>
              <option>Morning</option>
              <option>Midday</option>
              <option>Late afternoon</option>
              <option>Evening</option>
              <option>Flexible</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Timezone</Label>
            <Input value={timezone} onChange={(event) => setTimezone(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Contact preference</Label>
            <Select
              value={contactPreference}
              onChange={(event) => setContactPreference(event.target.value)}
            >
              <option>Email</option>
              <option>Phone</option>
              <option>Either</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Context for the coach</Label>
            <Textarea
              value={contextNotes}
              onChange={(event) => setContextNotes(event.target.value)}
              placeholder="Share what kind of support or focus would help."
            />
          </div>

          {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}

          <Button onClick={submit} disabled={isPending}>
            {isPending ? "Submitting..." : "Send coach request"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Request history</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {requests.length === 0 ? (
            <p className="text-sm text-[color:var(--muted-foreground)]">
              Booking requests will appear here after you submit one.
            </p>
          ) : (
            requests.map((request) => (
              <div
                key={request.id}
                className="rounded-[24px] border border-[color:var(--border)] bg-[color:var(--surface)]/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold">
                    {request.preferred_day} • {request.preferred_time}
                  </p>
                  <p className="text-xs uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">
                    {request.status}
                  </p>
                </div>
                <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
                  {request.timezone} • {request.contact_preference}
                </p>
                {request.context_notes ? (
                  <p className="mt-3 text-sm leading-6 text-[color:var(--muted-foreground)]">
                    {request.context_notes}
                  </p>
                ) : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
