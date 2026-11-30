import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentAuth } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

async function LoginScreen() {
  const auth = await getCurrentAuth();
  if (auth) redirect("/dashboard");

  const locale = await getLocale();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <Image
          src="/images/rfy-logo.svg"
          alt={t(locale, "brand.name")}
          width={420}
          height={170}
          priority
          unoptimized
          className="mx-auto mb-4 h-16 w-auto"
        />
        <h1 className="mb-2 text-center text-3xl font-bold text-slate-900">
          {t(locale, "login.welcome")}
        </h1>
        <p className="mb-8 text-center text-slate-500">{t(locale, "login.subtitle")}</p>
        <LoginForm locale={locale} />
        <p className="mt-6 text-center text-xs text-slate-500">{t(locale, "login.managed")}</p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-slate-100" />}>
      <LoginScreen />
    </Suspense>
  );
}
