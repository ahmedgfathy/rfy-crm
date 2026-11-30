import { Suspense } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { PageLoading } from "@/components/ui/page-loading";
import { requirePageAuth } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

async function ProfilePageContent() {
  const auth = await requirePageAuth("profile.view");
  const locale = await getLocale();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, "profile.title")}
        description={t(locale, "profile.subtitle")}
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">
              {t(locale, "profile.name")}
            </dt>
            <dd className="mt-1 text-sm text-slate-900">{auth.user.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">
              {t(locale, "profile.email")}
            </dt>
            <dd className="mt-1 text-sm text-slate-900">{auth.user.email}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">
              {t(locale, "profile.roles")}
            </dt>
            <dd className="mt-1 text-sm text-slate-900">{auth.roles.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-slate-500">
              {t(locale, "profile.accountStatus")}
            </dt>
            <dd className="mt-1 text-sm text-slate-900">
              {auth.user.isActive ? t(locale, "profile.active") : t(locale, "profile.disabled")}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">{t(locale, "profile.permissions")}</h2>
        <div className="flex flex-wrap gap-2">
          {auth.permissions.map((permission) => (
            <span
              key={permission}
              dir="ltr"
              className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700"
            >
              {permission}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProfilePageContent />
    </Suspense>
  );
}
