import Link from "next/link";
import { ArrowRight, HeartHandshake, ShieldAlert, Sparkles } from "lucide-react";
import { getUserContext } from "@/lib/auth";
import { appName, crisisResources, disclaimerText } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    title: "Solution-focused onboarding",
    description:
      "Gather what is already helping, where the user wants relief, and what a small next step could look like.",
    icon: Sparkles,
  },
  {
    title: "Daily support rhythm",
    description:
      "Track emotional check-ins, shape action plans, and surface weekly reflections grounded in strengths and exceptions.",
    icon: HeartHandshake,
  },
  {
    title: "Crisis-aware safety flow",
    description:
      "High-risk language pauses normal conversation, flags the case for review, and redirects to immediate support guidance.",
    icon: ShieldAlert,
  },
];

export default async function MarketingPage() {
  const { user } = await getUserContext();

  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,#d8ece5_0%,rgba(216,236,229,0.1)_48%,transparent_70%)]" />
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 pb-16 pt-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between rounded-full border border-[color:var(--border)] bg-white/75 px-5 py-3 shadow-sm backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--primary)] text-sm font-semibold text-white">
              S
            </div>
            <div>
              <p className="font-serif text-xl text-[color:var(--foreground)]">
                {appName}
              </p>
              <p className="text-xs text-[color:var(--muted-foreground)]">
                Calm support, not clinical care
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-[color:var(--muted-foreground)]">
              Log in
            </Link>
            <Link href={user ? "/dashboard" : "/signup"}>
              <Button>{user ? "Open dashboard" : "Start with care"}</Button>
            </Link>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-10 py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <Badge>Production-oriented MVP</Badge>
            <div className="space-y-6">
              <h1 className="max-w-3xl font-serif text-5xl leading-tight text-[color:var(--foreground)] sm:text-6xl">
                Emotional support that stays practical, strengths-based, and crisis-aware.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-[color:var(--muted-foreground)]">
                SOLACE helps people move from overwhelm toward small next steps
                through onboarding, guided AI conversations, check-ins, weekly
                reflections, coach booking, and immediate crisis redirection when
                risk is high.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href={user ? "/dashboard" : "/signup"}>
                <Button size="lg" className="w-full sm:w-auto">
                  {user ? "Continue to dashboard" : "Create account"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Existing member log in
                </Button>
              </Link>
            </div>

            <Card className="bg-[color:var(--surface)]">
              <CardContent className="p-6">
                <p className="text-sm leading-7 text-[color:var(--muted-foreground)]">
                  {disclaimerText}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="relative overflow-hidden border-none bg-[linear-gradient(135deg,#1f5a51_0%,#2c7668_35%,#edf6f1_100%)] text-white shadow-[0_30px_100px_rgba(28,73,66,0.22)]">
            <CardContent className="space-y-8 p-8 sm:p-10">
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-[0.3em] text-white/70">
                  What users can do
                </p>
                <h2 className="font-serif text-3xl">A steadier support rhythm</h2>
              </div>

              <div className="space-y-4">
                {features.map(({ title, description, icon: Icon }) => (
                  <div
                    key={title}
                    className="rounded-[26px] border border-white/20 bg-white/10 p-5 backdrop-blur"
                  >
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-lg font-semibold">{title}</p>
                    <p className="mt-2 text-sm leading-6 text-white/80">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-3">
          {crisisResources.map((resource) => (
            <Card key={resource.label}>
              <CardHeader>
                <CardTitle className="text-xl">{resource.label}</CardTitle>
                <CardDescription>{resource.detail}</CardDescription>
              </CardHeader>
              <CardContent>
                <a
                  href={resource.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-[color:var(--primary)]"
                >
                  Open official resource
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
