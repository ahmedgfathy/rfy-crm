"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import type { getMarketingContent } from "@/lib/content/marketing";
import type { Locale } from "@/lib/i18n";

type Content = ReturnType<typeof getMarketingContent>["trackingPage"];
type Result = { reference: string; status: string; origin: string; destination: string; mode: string; eta: string; events: { time: string; label: string; location: string }[] } | null;

const DEMO: Record<string, NonNullable<Result>> = {
  "DEMO-SEA-1001": {
    reference: "DEMO-SEA-1001", status: "IN_TRANSIT", origin: "Shanghai, CN", destination: "Alexandria, EG", mode: "Sea Freight", eta: "2026-12-06",
    events: [
      { time: "2026-11-20 09:10", label: "Booked", location: "Shanghai" },
      { time: "2026-11-23 15:40", label: "Departed origin", location: "Shanghai Port" },
      { time: "2026-11-28 08:00", label: "In transit", location: "Red Sea" },
    ],
  },
  "RFY-SEA-0001": {
    reference: "RFY-SEA-0001", status: "IN_TRANSIT", origin: "Shanghai, CN", destination: "Alexandria, EG", mode: "Sea Freight", eta: "2026-12-06",
    events: [
      { time: "2026-11-20 09:10", label: "Booked", location: "Shanghai" },
      { time: "2026-11-23 15:40", label: "Departed origin", location: "Shanghai Port" },
      { time: "2026-11-28 08:00", label: "In transit", location: "Red Sea" },
    ],
  },
};

export function TrackingLookup({ content, locale, initialRef }: { content: Content; locale: Locale; initialRef: string }) {
  const [ref, setRef] = useState(initialRef);
  const [result, setResult] = useState<Result>(initialRef ? DEMO[initialRef.trim().toUpperCase()] ?? null : null);
  const [searched, setSearched] = useState(!!initialRef);
  function lookup(value: string) {
    const key = value.trim().toUpperCase();
    setSearched(true);
    setResult(DEMO[key] ?? null);
  }
  return (
    <div className="space-y-6">
      <form onSubmit={(e) => { e.preventDefault(); lookup(ref); }} className="flex flex-col gap-3 sm:flex-row">
        <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder={content.placeholder} className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
        <button className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:shrink-0">{content.button}</button>
      </form>
      <button type="button" className="text-sm font-medium text-blue-700 hover:underline" onClick={() => { setRef("DEMO-SEA-1001"); lookup("DEMO-SEA-1001"); }}>{content.demoHint}: DEMO-SEA-1001</button>
      {searched && !result && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"><p className="font-medium">{content.notFoundTitle}</p><p className="mt-1">{content.notFoundBody}</p></div>}
      {result && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{content.resultTitle}</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{result.reference}</p>
            <div className="mt-3"><StatusBadge label={result.status.replace(/_/g, " ")} tone="info" /></div>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-slate-500">{content.origin}</dt><dd className="font-medium text-slate-900">{result.origin}</dd></div>
              <div><dt className="text-slate-500">{content.destination}</dt><dd className="font-medium text-slate-900">{result.destination}</dd></div>
              <div><dt className="text-slate-500">{locale === "ar" ? "النمط" : "Mode"}</dt><dd className="font-medium text-slate-900">{result.mode}</dd></div>
              <div><dt className="text-slate-500">{content.eta}</dt><dd className="font-medium text-slate-900">{result.eta}</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{content.timeline}</p>
            <ol className="mt-4 space-y-4">
              {result.events.map((e) => (
                <li key={e.time + e.label} className="relative border-s border-slate-200 ps-5">
                  <span className="absolute -start-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-600" />
                  <p className="text-sm font-medium text-slate-900">{e.label}</p>
                  <p className="text-xs text-slate-500">{e.location} · <span dir="ltr">{e.time}</span></p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
