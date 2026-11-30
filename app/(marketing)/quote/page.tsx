import { QuoteForm } from "@/components/marketing/quote-form";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function QuotePage() {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  const q = c.quotePage;
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{q.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">{q.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">{q.description}</p>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><QuoteForm content={q} /></div>
        </div>
        <aside className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-xl">
            <h2 className="text-sm font-semibold text-blue-300">{q.asideTitle}</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              {q.aside.map((item) => <li key={item} className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" /><span>{item}</span></li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <ol className="space-y-4 text-sm text-slate-700">
              {q.steps.map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">{i + 1}</span>
                  <p className="pt-0.5 font-medium text-slate-900">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
