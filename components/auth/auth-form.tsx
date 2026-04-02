"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type AuthFormProps = {
  mode: "login" | "signup";
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const redirectTo = searchParams.get("redirectTo") ?? "/dashboard";

  function handleSubmit(formData: FormData) {
    const payload = {
      preferred_name: formData.get("preferred_name"),
      email: formData.get("email"),
      password: formData.get("password"),
    };

    startTransition(async () => {
      setError(null);
      setMessage(null);

      const response = await fetch(
        mode === "login" ? "/api/auth/login" : "/api/auth/signup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const result = (await response.json()) as {
        error?: string;
        requiresEmailConfirmation?: boolean;
      };

      if (!response.ok) {
        setError(result.error ?? "Something went wrong.");
        return;
      }

      if (mode === "signup" && result.requiresEmailConfirmation) {
        setMessage(
          "Account created. Check your inbox to confirm your email before logging in.",
        );
        return;
      }

      router.push(mode === "signup" ? "/onboarding" : redirectTo);
      router.refresh();
    });
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>
          {mode === "login" ? "Welcome back to SOLACE" : "Create your SOLACE account"}
        </CardTitle>
        <CardDescription>
          {mode === "login"
            ? "Log in with your email and password."
            : "Start with an account so your support history stays private and synced."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-5">
          {mode === "signup" ? (
            <div className="space-y-2">
              <Label htmlFor="preferred_name">Preferred name</Label>
              <Input id="preferred_name" name="preferred_name" required />
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required />
          </div>

          {error ? <p className="text-sm text-[color:var(--danger)]">{error}</p> : null}
          {message ? <p className="text-sm text-[color:var(--primary)]">{message}</p> : null}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending
              ? "Working..."
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </Button>
        </form>

        <p className="mt-5 text-sm text-[color:var(--muted-foreground)]">
          {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
          <Link
            href={mode === "login" ? "/signup" : "/login"}
            className="font-semibold text-[color:var(--primary)]"
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
