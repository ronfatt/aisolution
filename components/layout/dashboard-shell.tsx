import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { DisclaimerBanner } from "@/components/layout/disclaimer-banner";
import { Button } from "@/components/ui/button";

type DashboardShellProps = {
  children: React.ReactNode;
  preferredName?: string | null;
  email?: string | null;
  isAdmin?: boolean;
};

export function DashboardShell({
  children,
  preferredName,
  email,
  isAdmin,
}: DashboardShellProps) {
  return (
    <div className="shell-grid min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid flex-1 gap-4 lg:grid-cols-[280px_1fr]">
          <aside className="rounded-[30px] border border-[color:var(--border)] bg-white/90 p-5 shadow-[0_10px_40px_rgba(56,78,71,0.07)] backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--primary)] text-white">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif text-2xl">SOLACE</p>
                <p className="text-sm text-[color:var(--muted-foreground)]">
                  {preferredName ?? email ?? "Support member"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <SidebarNav />
            </div>

            {isAdmin ? (
              <div className="mt-6 rounded-3xl bg-[color:var(--surface)] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-foreground)]">
                  Admin
                </p>
                <Link
                  href="/admin"
                  className="mt-2 block text-sm font-semibold text-[color:var(--primary)]"
                >
                  Open risk dashboard
                </Link>
              </div>
            ) : null}

            <form action="/api/auth/logout" method="post" className="mt-6">
              <Button type="submit" variant="secondary" className="w-full">
                Log out
              </Button>
            </form>
          </aside>

          <div className="space-y-4">
            <DisclaimerBanner />
            <div className="rounded-[32px] border border-[color:var(--border)] bg-white/92 p-5 shadow-[0_12px_50px_rgba(56,78,71,0.08)] backdrop-blur sm:p-7">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
