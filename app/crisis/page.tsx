import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { crisisResources } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CrisisPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-6 py-12">
      <div className="grid gap-6">
        <Card className="border-[color:var(--danger)]/20 bg-[#fff7f8]">
          <CardHeader>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--danger)] text-white">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="mt-4">
              SOLACE has paused normal conversation to focus on immediate safety.
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-base leading-8 text-[color:var(--muted-foreground)]">
              If you might hurt yourself, feel unsafe, or cannot stay safe on your own,
              please contact live crisis support now or call local emergency services.
              This platform is not an emergency service.
            </p>

            <div className="grid gap-4">
              {crisisResources.map((resource) => (
                <div
                  key={resource.label}
                  className="rounded-[24px] border border-[color:var(--border)] bg-white p-5"
                >
                  <p className="text-lg font-semibold">{resource.label}</p>
                  <p className="mt-2 text-sm leading-7 text-[color:var(--muted-foreground)]">
                    {resource.detail}
                  </p>
                  <a
                    href={resource.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block text-sm font-semibold text-[color:var(--primary)]"
                  >
                    Open official resource
                  </a>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="tel:988">
                <Button>Call 988</Button>
              </a>
              <Link href="/dashboard">
                <Button variant="secondary">Return to dashboard</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
