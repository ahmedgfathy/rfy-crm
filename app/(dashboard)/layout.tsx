import { Suspense } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { requirePageAuth, type AuthContext } from "@/lib/auth";
import { hasPermission, type PermissionKey } from "@/lib/permissions";

const NAV: Array<{ href: string; label: string; permission?: PermissionKey }> = [
  { href: "/dashboard", label: "Overview" },
  { href: "/customers", label: "Customers", permission: "customers.view" },
  { href: "/suppliers", label: "Suppliers", permission: "suppliers.view" },
  { href: "/shipments", label: "Shipments", permission: "shipments.view" },
  { href: "/users", label: "Users", permission: "users.view" },
  { href: "/roles", label: "Roles", permission: "roles.view" },
  { href: "/audit-logs", label: "Audit logs", permission: "audit.view" },
  { href: "/profile", label: "Profile", permission: "profile.view" },
];

function Navigation({ auth }: { auth: AuthContext }) {
  return (
    <nav className="flex flex-wrap gap-2">
      {NAV.filter(
        (item) => !item.permission || hasPermission(auth.permissions, item.permission),
      ).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const auth = await requirePageAuth();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="text-lg font-bold text-blue-700">RFY</Link>
            <Navigation auth={auth} />
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium">{auth.user.name || auth.user.email}</p>
              <p className="text-xs text-gray-500">{auth.roles.join(", ") || "No roles"}</p>
            </div>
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
