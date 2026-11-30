import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function FaqPage() {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  const faq = c.faqPage;
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{faq.eyebrow}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">{faq.title}</h1>
      <p className="mt-4 text-base leading-7 text-slate-600">{faq.description}</p>
      <div className="mt-10 space-y-3">
        {faq.items.map((item) => (
          <details key={item.q} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <summary className="cursor-pointer list-none text-sm font-semibold text-slate-900">{item.q}</summary>
            <p className="mt-3 text-sm leading-6 text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
