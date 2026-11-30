"use client";

import { useState } from "react";
import type { getMarketingContent } from "@/lib/content/marketing";

type Content = ReturnType<typeof getMarketingContent>["quotePage"];

export function QuoteForm({ content }: { content: Content }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const f = content.form;
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setBusy(false); setSent(true); e.currentTarget.reset();
  }
  if (sent) return <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900"><p className="text-lg font-semibold">{f.successTitle}</p><p className="mt-2 text-sm leading-6">{f.successBody}</p></div>;
  const input = "mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm";
  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-slate-700">{f.fullName}<input required name="name" className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{f.companyName}<input name="company" className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{f.email}<input required type="email" name="email" className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{f.phone}<input name="phone" className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{f.originCity}<input required name="origin" className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{f.destinationCity}<input required name="destination" className={input} /></label>
      <label className="text-sm font-medium text-slate-700">{f.freightMode}
        <select name="mode" className={input}><option>Sea</option><option>Air</option><option>Road</option><option>Multimodal</option></select>
      </label>
      <label className="text-sm font-medium text-slate-700">{f.cargoWeightKg}<input name="weight" type="number" min="0" step="any" className={input} /></label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">{f.cargoDescription}<textarea required name="cargo" rows={3} className={input} /></label>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">{f.additionalNotes}<textarea name="notes" rows={3} className={input} /></label>
      <p className="sm:col-span-2 text-xs text-slate-500">{f.responseTime}</p>
      <div className="sm:col-span-2"><button disabled={busy} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60">{busy ? f.submitting : f.submit}</button></div>
    </form>
  );
}
