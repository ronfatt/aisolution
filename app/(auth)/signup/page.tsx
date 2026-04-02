import { redirect } from "next/navigation";
import { getUserContext } from "@/lib/auth";
import { AuthForm } from "@/components/auth/auth-form";

export default async function SignupPage() {
  const { user } = await getUserContext();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
      <AuthForm mode="signup" />
    </main>
  );
}
