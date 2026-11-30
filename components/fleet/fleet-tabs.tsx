import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { t, type Locale, type MessageKey } from "@/lib/i18n";

const TABS: Array<{ section: string; href: string; key: MessageKey }> = [
  { section: "vehicles", href: "/fleet/vehicles", key: "fleet.vehicles" },
  { section: "drivers", href: "/fleet/drivers", key: "fleet.drivers" },
  { section: "warehouses", href: "/fleet/warehouses", key: "fleet.warehouses" },
];

export function FleetHeading({ locale, active }: { locale: Locale; active: string }) {
  return (
    <div className="space-y-4">
      <PageHeader
        title={t(locale, "fleet.title")}
        description={t(locale, "fleet.subtitle")}
      />
      <FleetTabs locale={locale} active={active} />
    </div>
  );
}

export function FleetTabs({ locale, active }: { locale: Locale; active: string }) {
  return (
    <nav
      aria-label={t(locale, "fleet.title")}
      className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
    >
      {TABS.map((tab) => {
        const current = tab.section === active;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={current ? "page" : undefined}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition ${
              current
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {t(locale, tab.key)}
          </Link>
        );
      })}
    </nav>
  );
}
