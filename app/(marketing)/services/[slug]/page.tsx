import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/marketing/icons";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  const service = c.services.items.find((s) => s.slug === slug);
  if (!service) notFound();
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <Link href="/services" className="text-sm font-medium text-blue-700 hover:underline">{locale === "ar" ? "← كل الخدمات" : "← All services"}</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative mb-6 overflow-hidden rounded-2xl"><Image src={service.image} alt={service.title} width={1400} height={700} className="h-64 w-full object-cover sm:h-80" /></div>
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100"><Icon name={service.icon} className="h-6 w-6" /></div>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-950">{service.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{service.description}</p>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">{c.servicePage.included}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {service.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  <span className="mt-0.5 text-blue-600"><Icon name="customs" className="h-4 w-4" /></span>{item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white shadow-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-300">{c.cta.eyebrow}</p>
          <h2 className="mt-3 text-xl font-semibold">{c.serviceDetail.ctaTitle}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">{c.serviceDetail.ctaBody}</p>
          <div className="mt-6 grid gap-3">
            <Link href="/quote" className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-blue-500">{c.cta.primary}</Link>
            <Link href="/contact" className="rounded-xl border border-white/20 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-white/10">{c.cta.secondary}</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
