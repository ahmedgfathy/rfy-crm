import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentAuth } from "@/lib/auth";

async function LoginScreen() {
  const auth = await getCurrentAuth();
  if (auth) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-bold text-gray-900">Welcome back</h1>
        <p className="mb-8 text-center text-gray-500">Sign in to your RFY account</p>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-gray-500">
          Access is managed by an administrator.
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-gray-100" />}>
      <LoginScreen />
    </Suspense>
  );
}
