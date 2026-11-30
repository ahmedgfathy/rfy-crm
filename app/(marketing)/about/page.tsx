import Image from "next/image";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function AboutPage() {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  const a = c.about;
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{a.eyebrow}</p>
      <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">{a.title}</h1>
      <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">{a.lede}</p>
      <div className="mt-10 relative overflow-hidden rounded-2xl">
        <Image src="/images/marketing/operations.jpg" alt={a.title} width={1400} height={800} className="h-72 w-full object-cover" />
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">{a.story.title}</h2>
          <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600"><p>{a.story.p1}</p><p>{a.story.p2}</p></div>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-950 p-6 text-white"><h2 className="text-sm font-semibold text-blue-300">{a.mission.title}</h2><p className="mt-2 text-sm leading-6 text-slate-300">{a.mission.body}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-sm font-semibold text-slate-900">{a.vision.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{a.vision.body}</p></div>
        </div>
      </div>
      <div className="mt-12">
        <h2 className="text-2xl font-semibold text-slate-950">{a.values.title}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {a.values.items.map((v) => (
            <div key={v.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-slate-900">{v.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{v.body}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">{a.capabilities.title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{a.capabilities.intro}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {a.capabilities.items.map((item) => (
            <div key={item.title} className="rounded-xl bg-slate-50 p-4">
              <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
