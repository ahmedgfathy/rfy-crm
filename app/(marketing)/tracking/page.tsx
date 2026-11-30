import { TrackingLookup } from "@/components/marketing/tracking-lookup";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function TrackingPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  const { ref } = await searchParams;
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{c.trackingPage.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">{c.trackingPage.title}</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">{c.trackingPage.description}</p>
      </div>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <TrackingLookup content={c.trackingPage} locale={locale} initialRef={ref ?? ""} />
      </div>
    </div>
  );
}
