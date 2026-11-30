"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LocaleSwitcher } from "@/components/dashboard/locale-switcher";
import { Icon } from "@/components/marketing/icons";
import type { getMarketingContent } from "@/lib/content/marketing";
import type { Locale } from "@/lib/i18n";

type Content = ReturnType<typeof getMarketingContent>;

export function SiteHeader({ locale, content, authed }: { locale: Locale; content: Content; authed: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/", label: content.nav.home },
    { href: "/services", label: content.nav.services },
    { href: "/about", label: content.nav.about },
    { href: "/tracking", label: content.nav.tracking },
    { href: "/contact", label: content.nav.contact },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="shrink-0" aria-label={content.brand.name}>
          <Image src="/images/rfy-logo.svg" alt={content.brand.name} width={420} height={170} priority unoptimized className="h-9 w-auto sm:h-10" />
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((l) => {
            const active = pathname === l.href || (l.href !== "/" && pathname.startsWith(l.href));
            return <Link key={l.href} href={l.href} className={`rounded-xl px-3 py-2 text-sm font-medium transition ${active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>{l.label}</Link>;
          })}
        </nav>
        <div className="flex items-center gap-2">
          <LocaleSwitcher locale={locale} />
          <Link href={authed ? "/dashboard" : "/login"} className="hidden rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex">{authed ? content.nav.dashboard : content.nav.login}</Link>
          <Link href="/quote" className="hidden rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:inline-flex">{content.nav.quote}</Link>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-700 lg:hidden" aria-label={content.nav.menu ?? (locale === "ar" ? "القائمة" : "Menu")} onClick={() => setOpen(true)}><Icon name="menu" /></button>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 end-0 w-80 max-w-[85vw] bg-white p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">{content.brand.name}</span>
              <button type="button" className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200" onClick={() => setOpen(false)} aria-label={content.nav.close ?? (locale === "ar" ? "إغلاق" : "Close")}><Icon name="x" className="h-4 w-4" /></button>
            </div>
            <nav className="space-y-1">
              {[...links, { href: "/faq", label: content.nav.faq }, { href: "/careers", label: content.nav.careers }].map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">{l.label}</Link>
              ))}
            </nav>
            <div className="mt-4 grid gap-2">
              <Link href="/quote" onClick={() => setOpen(false)} className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white">{content.nav.quote}</Link>
              <Link href={authed ? "/dashboard" : "/login"} onClick={() => setOpen(false)} className="rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-medium text-slate-700">{authed ? content.nav.dashboard : content.nav.login}</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
