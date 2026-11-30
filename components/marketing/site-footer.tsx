import Link from "next/link";
import type { getMarketingContent } from "@/lib/content/marketing";

type Content = ReturnType<typeof getMarketingContent>;

export function SiteFooter({ content }: { content: Content }) {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4">
        <div>
          <p className="text-lg font-semibold text-white">{content.brand.name}</p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">{content.footer.blurb}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{content.footer.servicesTitle}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {content.services.items.slice(0, 5).map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} className="transition hover:text-white">{s.title}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{content.footer.companyTitle}</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/about" className="transition hover:text-white">{content.nav.about}</Link></li>
            <li><Link href="/careers" className="transition hover:text-white">{content.nav.careers}</Link></li>
            <li><Link href="/faq" className="transition hover:text-white">{content.nav.faq}</Link></li>
            <li><Link href="/privacy" className="transition hover:text-white">{content.legal.privacy.title}</Link></li>
            <li><Link href="/terms" className="transition hover:text-white">{content.legal.terms.title}</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{content.footer.contactTitle}</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li><a href="mailto:ops@rfylogistics.com" className="transition hover:text-white">ops@rfylogistics.com</a></li>
            <li><a href="tel:+201000000000" className="transition hover:text-white" dir="ltr">+20 100 000 0000</a></li>
            <li>{content.contactPage.hoursLabel}: {content.contactPage.hoursLabel ? "" : ""}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} {content.brand.name}. {content.footer.rights}</p>
          <p className="max-w-xl">{content.footer.placeholderNote}</p>
        </div>
      </div>
    </footer>
  );
}
