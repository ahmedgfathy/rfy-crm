import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/marketing/icons";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

export default async function HomePage() {
  const locale = await getLocale();
  const c = getMarketingContent(locale);
  return (
    <>
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" poster={c.hero.image} aria-hidden="true">
          <source src={c.hero.video} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-slate-950/65" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-slate-950/25 rtl:bg-gradient-to-l" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-300">{c.hero.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              {c.hero.titleLead} <span className="text-blue-400">{c.hero.titleAccent}</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">{c.hero.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/quote" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500">{c.nav.quote}</Link>
              <Link href="/tracking" className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">{c.nav.tracking}</Link>
            </div>
            <ul className="mt-8 space-y-3">
              {c.hero.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm text-slate-300">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-500/20 text-blue-300"><Icon name="customs" className="h-3.5 w-3.5" /></span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur sm:p-8">
            <p className="text-sm font-semibold text-white">{c.hero.panelTitle}</p>
            <p className="mt-1 text-sm text-slate-400">{c.hero.panelSub}</p>
            <form action="/tracking" method="get" className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input name="ref" placeholder={c.trackingPage.placeholder} className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30" />
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 sm:shrink-0">{c.trackingPage.button}</button>
            </form>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {c.stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-2xl font-semibold text-white">{s.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{c.services.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{c.services.title}</h2>
          <p className="mt-4 text-base leading-7 text-slate-600">{c.services.description}</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {c.services.items.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg">
              <div className="relative h-44">
                <Image src={s.image} alt={s.title} fill className="object-cover transition duration-300 group-hover:scale-[1.02]" />
              </div>
              <div className="p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100"><Icon name={s.icon} /></div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{s.short}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{c.why.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{c.why.title}</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">{c.why.description}</p>
            <div className="relative mt-8 overflow-hidden rounded-2xl">
              <Image src="/images/marketing/operations.jpg" alt={c.about.title} width={1200} height={800} className="h-64 w-full object-cover" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {c.why.items.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{c.coverage.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{c.coverage.title}</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">{c.coverage.description}</p>
            <p className="mt-6 text-xs text-slate-500">{c.coverage.mapCaption}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {c.coverage.modes.map((m) => (
              <div key={m.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-900">{m.label}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{m.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{c.industries.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{c.industries.title}</h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{c.industries.description}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {c.industries.items.map((item) => (
              <div key={item} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">{item}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-600">{c.process.eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{c.process.title}</h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">{c.process.description}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {c.process.steps.map((step, i) => (
            <div key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white">{i + 1}</span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white shadow-xl sm:px-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-300">{c.cta.eyebrow}</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">{c.cta.title}</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">{c.cta.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/quote" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500">{c.cta.primary}</Link>
            <Link href="/contact" className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">{c.cta.secondary}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
