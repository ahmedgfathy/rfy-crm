import Link from "next/link";
import { t, type Locale, type MessageKey } from "@/lib/i18n";

const TABS: Array<{ section: string; href: string; key: MessageKey }> = [
  { section: "vehicles", href: "/fleet/vehicles", key: "fleet.vehicles" },
  { section: "drivers", href: "/fleet/drivers", key: "fleet.drivers" },
  { section: "warehouses", href: "/fleet/warehouses", key: "fleet.warehouses" },
];

export function FleetHeading({ locale, active }: { locale: Locale; active: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl">{t(locale, "fleet.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">{t(locale, "fleet.subtitle")}</p>
      </div>
      <FleetTabs locale={locale} active={active} />
    </div>
  );
}

export function FleetTabs({ locale, active }: { locale: Locale; active: string }) {
  return (
    <nav
      aria-label={t(locale, "fleet.title")}
      className="flex gap-1 overflow-x-auto border-b border-gray-200"
    >
      {TABS.map((tab) => {
        const current = tab.section === active;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={current ? "page" : undefined}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${
              current
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            {t(locale, tab.key)}
          </Link>
        );
      })}
    </nav>
  );
}
