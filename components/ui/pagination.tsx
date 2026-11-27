"use client";

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  noun = "records",
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  noun?: string;
}) {
  return (
    <div className="flex items-center gap-3 text-sm text-gray-600">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="rounded border border-gray-300 px-3 py-1 disabled:opacity-50"
      >
        Previous
      </button>
      <span>
        Page {page} · {total} {noun}
      </span>
      <button
        type="button"
        disabled={page * pageSize >= total}
        onClick={() => onPageChange(page + 1)}
        className="rounded border border-gray-300 px-3 py-1 disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}
