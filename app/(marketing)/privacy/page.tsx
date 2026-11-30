import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function PrivacyPage() {
  const locale = await getLocale();
  const { privacy } = getMarketingContent(locale).legal;
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
      <h1 className="text-4xl font-semibold tracking-tight text-slate-950">{privacy.title}</h1>
      <p className="mt-2 text-sm text-slate-500">{privacy.updated}</p>
      <p className="mt-6 text-base leading-7 text-slate-600">{privacy.intro}</p>
      <div className="mt-10 space-y-8">
        {privacy.sections.map((s) => (
          <section key={s.h}><h2 className="text-lg font-semibold text-slate-900">{s.h}</h2><div className="mt-3 space-y-3 text-sm leading-6 text-slate-600">{s.p.map((p) => <p key={p}>{p}</p>)}</div></section>
        ))}
      </div>
    </div>
  );
}
