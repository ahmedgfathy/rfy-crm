import { requirePageAuth } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export default async function ProfilePage() {
  const auth = await requirePageAuth("profile.view");
  const locale = await getLocale();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t(locale, "profile.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t(locale, "profile.subtitle")}</p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">
              {t(locale, "profile.name")}
            </dt>
            <dd className="mt-1 text-sm text-gray-900">{auth.user.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">
              {t(locale, "profile.email")}
            </dt>
            <dd className="mt-1 text-sm text-gray-900">{auth.user.email}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">
              {t(locale, "profile.roles")}
            </dt>
            <dd className="mt-1 text-sm text-gray-900">{auth.roles.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">
              {t(locale, "profile.accountStatus")}
            </dt>
            <dd className="mt-1 text-sm text-gray-900">
              {auth.user.isActive ? t(locale, "profile.active") : t(locale, "profile.disabled")}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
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
