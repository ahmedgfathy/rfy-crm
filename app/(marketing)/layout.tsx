import { Suspense } from "react";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { getCurrentAuth } from "@/lib/auth";
import { getMarketingContent } from "@/lib/content/marketing";
import { getLocale } from "@/lib/i18n-server";

async function MarketingShell({ children }: { children: React.ReactNode }) {
  const [locale, auth] = await Promise.all([getLocale(), getCurrentAuth()]);
  const content = getMarketingContent(locale);
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader locale={locale} content={content} authed={!!auth} />
      <main>{children}</main>
      <SiteFooter content={content} />
    </div>
  );
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <MarketingShell>{children}</MarketingShell>
    </Suspense>
  );
}
