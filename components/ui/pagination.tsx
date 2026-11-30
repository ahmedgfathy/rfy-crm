"use client";

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  noun = "records",
  previousLabel = "Previous",
  nextLabel = "Next",
  pageLabel = "Page",
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  noun?: string;
  previousLabel?: string;
  nextLabel?: string;
  pageLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 sm:justify-start sm:gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:py-1.5"
      >
        {previousLabel}
      </button>
      <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
        {pageLabel} {page} · {total} {noun}
      </span>
      <button
        type="button"
        disabled={page * pageSize >= total}
        onClick={() => onPageChange(page + 1)}
        className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:py-1.5"
      >
        {nextLabel}
      </button>
    </div>
  );
}
