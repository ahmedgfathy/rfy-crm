import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { AdminMenu, type NavItem } from "@/components/dashboard/admin-menu";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { requirePageAuth, type AuthContext } from "@/lib/auth";
import { hasPermission, type PermissionKey } from "@/lib/permissions";

const NAV: Array<{ href: string; label: string; permission?: PermissionKey }> = [
  { href: "/dashboard", label: "Overview" },
  { href: "/customers", label: "Customers", permission: "customers.view" },
  { href: "/suppliers", label: "Suppliers", permission: "suppliers.view" },
  { href: "/shipments", label: "Shipments", permission: "shipments.view" },
  { href: "/freight", label: "Freight", permission: "freight.view" },
  { href: "/customs", label: "Customs", permission: "customs.view" },
  { href: "/transport", label: "Transport", permission: "transport.view" },
  { href: "/fleet", label: "Fleet", permission: "fleet.view" },
];

const ADMIN_NAV: Array<{ href: string; label: string; permission: PermissionKey }> = [
  { href: "/users", label: "Users", permission: "users.view" },
  { href: "/roles", label: "Roles", permission: "roles.view" },
  { href: "/audit-logs", label: "Audit logs", permission: "audit.view" },
  { href: "/profile", label: "Profile", permission: "profile.view" },
];

function Navigation({ auth }: { auth: AuthContext }) {
  const adminItems: NavItem[] = ADMIN_NAV.filter((item) =>
    hasPermission(auth.permissions, item.permission),
  ).map((item) => ({ href: item.href, label: item.label }));

  return (
    <nav className="flex flex-nowrap items-center gap-0.5">
      {NAV.filter(
        (item) => !item.permission || hasPermission(auth.permissions, item.permission),
      ).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="whitespace-nowrap rounded-lg px-2 py-2 text-[13px] font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
        >
          {item.label}
        </Link>
      ))}
      <AdminMenu items={adminItems} />
    </nav>
  );
}

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const auth = await requirePageAuth();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-nowrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link
              href="/dashboard"
              className="shrink-0"
              aria-label="RFY Logistics — dashboard"
            >
              <Image
                src="/images/rfy-logo.svg"
                alt="RFY Logistics"
                width={420}
                height={170}
                priority
                unoptimized
                className="h-10 w-auto"
              />
            </Link>
            <Navigation auth={auth} />
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <p className="hidden max-w-[260px] truncate whitespace-nowrap text-sm text-gray-700 md:block">
              <span className="font-medium">{auth.user.name || auth.user.email}</span>
              <span className="text-gray-400"> · </span>
              <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                {auth.roles.join(", ") || "No roles"}
              </span>
            </p>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
