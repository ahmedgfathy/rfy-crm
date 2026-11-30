import { Suspense } from "react";
import Link from "next/link";
import { requirePageAuth } from "@/lib/auth";
import { getDashboardStats } from "@/lib/data/dashboard";
import { t, shipmentStatusLabel, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { SHIPMENT_STATUS_TONES } from "@/lib/logistics";
import { hasPermission } from "@/lib/permissions";
import { StatusBadge } from "@/components/ui/status-badge";

type IconName =
  | "alert"
  | "building"
  | "check"
  | "chevron"
  | "clock"
  | "package"
  | "route"
  | "shield"
  | "truck"
  | "users";

const ICONS: Record<IconName, React.ReactNode> = {
  alert: (
    <>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </>
  ),
  building: (
    <>
      <path d="M3 21h18" />
      <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
      <path d="M9 7h1" />
      <path d="M14 7h1" />
      <path d="M9 11h1" />
      <path d="M14 11h1" />
      <path d="M10 21v-4h4v4" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  package: (
    <>
      <path d="m21 8-9-5-9 5v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M12 13v8" />
    </>
  ),
  route: (
    <>
      <circle cx="5" cy="19" r="2" />
      <circle cx="19" cy="5" r="2" />
      <path d="M7 19h5a4 4 0 0 0 4-4V9" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  truck: (
    <>
      <path d="M10 17h4V5H2v12h3" />
      <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5" />
      <circle cx="7.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
};

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

type StatTone =
  | "amber"
  | "blue"
  | "cyan"
  | "emerald"
  | "indigo"
  | "rose"
  | "slate"
  | "violet";

const STAT_TONES: Record<StatTone, { accent: string; tile: string }> = {
  amber: { accent: "bg-amber-500", tile: "bg-amber-50 text-amber-600" },
  blue: { accent: "bg-blue-500", tile: "bg-blue-50 text-blue-600" },
  cyan: { accent: "bg-cyan-500", tile: "bg-cyan-50 text-cyan-600" },
  emerald: { accent: "bg-emerald-500", tile: "bg-emerald-50 text-emerald-600" },
  indigo: { accent: "bg-indigo-500", tile: "bg-indigo-50 text-indigo-600" },
  rose: { accent: "bg-rose-500", tile: "bg-rose-50 text-rose-600" },
  slate: { accent: "bg-slate-500", tile: "bg-slate-100 text-slate-600" },
  violet: { accent: "bg-violet-500", tile: "bg-violet-50 text-violet-600" },
};

const BAR_TONES = {
  neutral: "bg-slate-400",
  info: "bg-blue-500",
  warning: "bg-amber-500",
  success: "bg-emerald-500",
  danger: "bg-rose-500",
} as const;

function StatCard({
  label,
  value,
  hint,
  icon,
  tone,
}: {
  label: string;
  value: number;
  hint?: string;
  icon: IconName;
  tone: StatTone;
}) {
  const styles = STAT_TONES[tone];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/60">
      <span className={`absolute inset-x-0 top-0 h-1 ${styles.accent}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {label}
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${styles.tile}`}
        >
          <Icon name={icon} />
        </span>
      </div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number | string;
  icon: IconName;
  tone: StatTone;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${STAT_TONES[tone].tile}`}
      >
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 text-xl font-semibold text-slate-900 tabular-nums">{value}</p>
      </div>
    </div>
  );
}

function ShipmentStatusPanel({
  locale,
  distribution,
  total,
}: {
  locale: Locale;
  distribution: Array<{ status: string; count: number }>;
  total: number;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {t(locale, "dashboard.shipmentsByStatus")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {t(locale, "dashboard.totalShipments")}:{" "}
            <span className="font-semibold text-slate-900 tabular-nums">{total}</span>
          </p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
          <Icon name="package" />
        </span>
      </div>

      {distribution.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
          —
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {distribution.map((entry) => {
            const tone =
              SHIPMENT_STATUS_TONES[
                entry.status as keyof typeof SHIPMENT_STATUS_TONES
              ] ?? "neutral";
            const share = total > 0 ? Math.round((entry.count / total) * 100) : 0;
            const width = entry.count > 0 ? Math.max(3, share) : 0;

            return (
              <li key={entry.status}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <StatusBadge
                    label={shipmentStatusLabel(locale, entry.status)}
                    tone={tone}
                  />
                  <span className="text-slate-500">
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {entry.count}
                    </span>
                    <span className="ms-1.5 text-xs text-slate-400 tabular-nums">
                      {share}%
                    </span>
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${BAR_TONES[tone]} transition-[width]`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function AttentionPanel({
  locale,
  delayed,
  pending,
  canOpenShipments,
}: {
  locale: Locale;
  delayed: number;
  pending: number;
  canOpenShipments: boolean;
}) {
  const hasAttention = delayed + pending > 0;

  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm ${
        hasAttention
          ? "border-amber-200 bg-gradient-to-br from-amber-50 via-white to-white"
          : "border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-white"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
            hasAttention ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
          }`}
        >
          <Icon name={hasAttention ? "alert" : "shield"} />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            {t(locale, hasAttention ? "dashboard.needsAttention" : "dashboard.allClear")}
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            {t(
              locale,
              hasAttention ? "dashboard.attentionBody" : "dashboard.allClearBody",
            )}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-white/80 bg-white/80 p-3 shadow-sm backdrop-blur">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            {t(locale, "dashboard.delayed")}
          </p>
          <p
            className={`mt-1 text-2xl font-semibold tabular-nums ${
              delayed > 0 ? "text-rose-600" : "text-slate-900"
            }`}
          >
            {delayed}
          </p>
        </div>
        <div className="rounded-2xl border border-white/80 bg-white/80 p-3 shadow-sm backdrop-blur">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            {t(locale, "dashboard.awaitingAction")}
          </p>
          <p
            className={`mt-1 text-2xl font-semibold tabular-nums ${
              pending > 0 ? "text-amber-600" : "text-slate-900"
            }`}
          >
            {pending}
          </p>
        </div>
      </div>

      {hasAttention && canOpenShipments && (
        <Link
          href="/shipments"
          className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-white px-3.5 py-2 text-sm font-semibold text-amber-800 shadow-sm transition hover:bg-amber-100/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
        >
          {t(locale, "dashboard.openShipments")}
          <Icon name="chevron" className="h-4 w-4 rtl:rotate-180" />
        </Link>
      )}
    </section>
  );
}

type QuickAction = {
  href: string;
  label: string;
  icon: IconName;
  tone: StatTone;
};

function QuickActionsPanel({ locale, actions }: { locale: Locale; actions: QuickAction[] }) {
  if (actions.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">
        {t(locale, "dashboard.quickActions")}
      </h2>
      <div className="mt-3 space-y-1">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-center justify-between gap-3 rounded-2xl px-3 py-3 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${STAT_TONES[action.tone].tile}`}
              >
                <Icon name={action.icon} className="h-5 w-5" />
              </span>
              <span className="truncate text-sm font-medium text-slate-800 group-hover:text-slate-950">
                {action.label}
              </span>
            </span>
            <Icon
              name="chevron"
              className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-slate-700 rtl:rotate-180"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}

async function Overview() {
  const auth = await requirePageAuth();
  const locale = await getLocale();
  const stats = await getDashboardStats();
  const firstName = auth.user.name?.split(" ")[0] || auth.user.email;
  const canSeeCustomers = hasPermission(auth.permissions, "customers.view");
  const canSeeSuppliers = hasPermission(auth.permissions, "suppliers.view");
  const canSeeShipments = hasPermission(auth.permissions, "shipments.view");
  const canSeeUsers = hasPermission(auth.permissions, "users.view");
  const completionRate =
    stats.totalShipments > 0
      ? Math.round((stats.deliveredShipments / stats.totalShipments) * 100)
      : 0;

  const quickActions: QuickAction[] = [];
  if (canSeeShipments) {
    quickActions.push({
      href: "/shipments",
      label: t(locale, "dashboard.openShipments"),
      icon: "truck",
      tone: "blue",
    });
  }
  if (canSeeCustomers) {
    quickActions.push({
      href: "/customers",
      label: t(locale, "nav.customers"),
      icon: "users",
      tone: "cyan",
    });
  }
  if (canSeeSuppliers) {
    quickActions.push({
      href: "/suppliers",
      label: t(locale, "dashboard.suppliersCarriers"),
      icon: "building",
      tone: "violet",
    });
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-slate-950 p-6 text-white shadow-xl shadow-slate-900/20 sm:p-8">
        <div
          className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-blue-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 start-1/4 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {t(locale, "dashboard.live")}
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              {t(locale, "dashboard.title")}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Icon name="users" className="h-4 w-4 text-slate-400" />
                {t(locale, "dashboard.signedInAs")}{" "}
                <span className="font-semibold text-white">{firstName}</span>
              </span>
              <span
                className="hidden h-1 w-1 rounded-full bg-slate-600 sm:inline-block"
                aria-hidden="true"
              />
              <span>
                {t(locale, "dashboard.roles")}:{" "}
                <span className="text-slate-100">{auth.roles.join(" · ") || "—"}</span>
              </span>
            </div>
          </div>

          {canSeeShipments && (
            <Link
              href="/shipments"
              className="inline-flex w-fit items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/10 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              {t(locale, "dashboard.openShipments")}
              <Icon name="chevron" className="h-4 w-4 rtl:rotate-180" />
            </Link>
          )}
        </div>
      </section>

      {canSeeShipments && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={t(locale, "dashboard.activeShipments")}
            value={stats.totalShipments}
            icon="truck"
            tone="blue"
          />
          <StatCard
            label={t(locale, "dashboard.awaitingAction")}
            value={stats.pendingShipments}
            hint={t(locale, "dashboard.draftOrBooked")}
            icon="clock"
            tone="amber"
          />
          <StatCard
            label={t(locale, "dashboard.inProgress")}
            value={stats.inProgressShipments}
            icon="route"
            tone="indigo"
          />
          <StatCard
            label={t(locale, "dashboard.delivered")}
            value={stats.deliveredShipments}
            icon="check"
            tone="emerald"
          />
        </section>
      )}

      {canSeeShipments && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <ShipmentStatusPanel
            locale={locale}
            distribution={stats.statusDistribution}
            total={stats.totalShipments}
          />
          <div className="space-y-6">
            <AttentionPanel
              locale={locale}
              delayed={stats.delayedShipments}
              pending={stats.pendingShipments}
              canOpenShipments={canSeeShipments}
            />
            <QuickActionsPanel locale={locale} actions={quickActions} />
          </div>
        </div>
      )}

      {!canSeeShipments && <QuickActionsPanel locale={locale} actions={quickActions} />}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {canSeeCustomers && (
          <MiniStat
            label={t(locale, "dashboard.activeCustomers")}
            value={stats.customerCount}
            icon="users"
            tone="cyan"
          />
        )}
        {canSeeSuppliers && (
          <MiniStat
            label={t(locale, "dashboard.activeSuppliers")}
            value={stats.supplierCount}
            icon="building"
            tone="violet"
          />
        )}
        {canSeeUsers && (
          <MiniStat
            label={t(locale, "dashboard.users")}
            value={stats.userCount}
            icon="shield"
            tone="slate"
          />
        )}
        {canSeeShipments && (
          <MiniStat
            label={t(locale, "dashboard.completionRate")}
            value={`${completionRate}%`}
            icon="check"
            tone="emerald"
          />
        )}
      </section>
    </div>
  );
}

function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="h-52 animate-pulse rounded-2xl bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm"
          />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm" />
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Overview />
    </Suspense>
  );
}
