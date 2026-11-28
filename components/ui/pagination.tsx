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
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600 sm:justify-start sm:gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="rounded border border-gray-300 px-3 py-2 disabled:opacity-50 sm:py-1"
      >
        {previousLabel}
      </button>
      <span>
        {pageLabel} {page} · {total} {noun}
      </span>
      <button
        type="button"
        disabled={page * pageSize >= total}
        onClick={() => onPageChange(page + 1)}
        className="rounded border border-gray-300 px-3 py-2 disabled:opacity-50 sm:py-1"
      >
        {nextLabel}
      </button>
    </div>
  );
}
