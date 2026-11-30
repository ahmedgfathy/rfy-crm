import Link from "next/link";

export default function MarketingNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">Page not found</h1>
      <p className="mt-4 text-base leading-7 text-slate-600">The page may have moved. Let us get you back on course.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Back to home</Link>
        <Link href="/services" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">Browse services</Link>
      </div>
    </div>
  );
}
