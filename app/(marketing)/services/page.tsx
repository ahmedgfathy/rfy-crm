import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/marketing/icons";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function ServicesPage() {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{c.servicePage.eyebrow}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">{c.servicePage.title}</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{c.servicePage.description}</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {c.services.items.map((s) => (
          <Link key={s.slug} href={`/services/${s.slug}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg">
            <div className="relative h-44"><Image src={s.image} alt={s.title} fill className="object-cover transition duration-300 group-hover:scale-[1.02]" /></div>
            <div className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 group-hover:bg-blue-600 group-hover:text-white"><Icon name={s.icon} /></div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">{s.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{s.short}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
