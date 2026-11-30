import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { AdminMenu, type NavItem } from "@/components/dashboard/admin-menu";
import { LocaleSwitcher } from "@/components/dashboard/locale-switcher";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { requirePageAuth, type AuthContext } from "@/lib/auth";
import { t, type Locale, type MessageKey } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { hasPermission, type PermissionKey } from "@/lib/permissions";

const NAV: Array<{ href: string; key: MessageKey; permission?: PermissionKey }> = [
  { href: "/dashboard", key: "nav.overview" },
  { href: "/customers", key: "nav.customers", permission: "customers.view" },
  { href: "/suppliers", key: "nav.suppliers", permission: "suppliers.view" },
  { href: "/shipments", key: "nav.shipments", permission: "shipments.view" },
  { href: "/freight", key: "nav.freight", permission: "freight.view" },
  { href: "/customs", key: "nav.customs", permission: "customs.view" },
  { href: "/transport", key: "nav.transport", permission: "transport.view" },
];

const FLEET_NAV: Array<{ href: string; key: MessageKey; permission: PermissionKey }> = [
  { href: "/fleet/vehicles", key: "fleet.vehicles", permission: "fleet.view" },
  { href: "/fleet/drivers", key: "fleet.drivers", permission: "fleet.view" },
  { href: "/fleet/warehouses", key: "fleet.warehouses", permission: "fleet.view" },
];

const ADMIN_NAV: Array<{ href: string; key: MessageKey; permission: PermissionKey }> = [
  { href: "/users", key: "nav.users", permission: "users.view" },
  { href: "/roles", key: "nav.roles", permission: "roles.view" },
  { href: "/audit-logs", key: "nav.auditLogs", permission: "audit.view" },
  { href: "/profile", key: "nav.profile", permission: "profile.view" },
];

function buildItems(
  auth: AuthContext,
  locale: Locale,
  entries: Array<{ href: string; key: MessageKey; permission?: PermissionKey }>,
): NavItem[] {
  return entries
    .filter((item) => !item.permission || hasPermission(auth.permissions, item.permission))
    .map((item) => ({ href: item.href, label: t(locale, item.key) }));
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900" aria-busy="true">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-3 sm:px-4 sm:py-4">
          <div className="h-8 w-28 animate-pulse rounded bg-slate-200 sm:h-10 sm:w-36" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-4 sm:py-8">
        <p className="text-sm text-slate-500">…</p>
      </main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const auth = await requirePageAuth();
  const locale = await getLocale();

  const navItems = buildItems(auth, locale, NAV);
  const fleetItems = buildItems(auth, locale, FLEET_NAV);
  const adminItems = buildItems(auth, locale, ADMIN_NAV);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.10),_transparent_60%)]"
        aria-hidden="true"
      />
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-4 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-6">
            <MobileNav
              label={t(locale, "nav.menu")}
              closeLabel={t(locale, "nav.close")}
              websiteLabel={t(locale, "nav.website")}
              groups={[
                { items: navItems },
                { title: t(locale, "nav.fleet"), items: fleetItems },
                { title: t(locale, "nav.administration"), items: adminItems },
              ]}
            />
            <Link href="/dashboard" className="shrink-0" aria-label={t(locale, "brand.name")}>
              <Image
                src="/images/rfy-logo.svg"
                alt={t(locale, "brand.name")}
                width={420}
                height={170}
                priority
                unoptimized
                className="h-8 w-auto sm:h-10"
              />
            </Link>
            <div className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  {item.label}
                </Link>
              ))}
              <AdminMenu items={fleetItems} label={t(locale, "nav.fleet")} />
              <AdminMenu items={adminItems} label={t(locale, "nav.administration")} />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
            >
              {t(locale, "nav.website")}
            </Link>
            <LocaleSwitcher locale={locale} />
            <LogoutButton
              label={t(locale, "nav.signOut")}
              pendingLabel={t(locale, "nav.signingOut")}
            />
          </div>
        </div>
      </header>
      <main className="relative mx-auto w-full max-w-6xl px-3 py-5 sm:px-4 sm:py-8">{children}</main>
    </div>
  );
}

