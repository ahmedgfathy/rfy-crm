"use client";

import { useState } from "react";
import type { getMarketingContent } from "@/lib/content/marketing";

type Content = ReturnType<typeof getMarketingContent>["contactPage"];

export function ContactForm({ content }: { content: Content }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 500));
    setBusy(false);
    setSent(true);
    e.currentTarget.reset();
  }
  if (sent) return <div className="rounded-xl bg-emerald-50 p-5 text-sm text-emerald-800"><p className="font-semibold">{content.successTitle}</p><p className="mt-1">{content.successBody}</p></div>;
  const input = "mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm";
  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-slate-700">{content.name}<input name="name" required className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{content.email}<input name="email" type="email" required className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{content.phone}<input name="phone" className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{content.company}<input name="company" className={input} /></label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">{content.subject}<input name="subject" required className={input} /></label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">{content.message}<textarea name="message" required rows={5} className={input} /></label>
      <div className="sm:col-span-2"><button disabled={busy} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">{busy ? content.submitting : content.submit}</button></div>
    </form>
  );
}
