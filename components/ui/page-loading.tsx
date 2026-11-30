export function PageLoading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="h-36 animate-pulse rounded-2xl bg-slate-200" />
      <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm" />
    </div>
  );
}
