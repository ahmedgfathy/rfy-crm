import { CareersForm } from "@/components/marketing/careers-form";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function CareersPage() {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  const careers = c.careersPage;
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{careers.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">{careers.title}</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">{careers.description}</p>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">{careers.openingsEmpty}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{careers.openingsEmptyBody}</p>
          <p className="mt-4 text-sm leading-6 text-slate-500">{careers.note}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3 sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">{careers.applyTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">{careers.applyBody}</p>
          <div className="mt-5"><CareersForm content={careers} /></div>
        </div>
      </div>
    </div>
  );
}
