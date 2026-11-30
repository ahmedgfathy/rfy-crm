"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { readError } from "@/lib/client-api";

export const inputClass =
  "mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900";

export const labelClass = "block text-sm text-slate-700";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={labelClass}>
      {label}
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-500">{children}</p>;
}

export function toMinorInput(minor: number | null | undefined) {
  if (minor === null || minor === undefined) return "";
  return (minor / 100).toFixed(2);
}

export function formatMoney(minor: number, currency = "EGP") {
  return `${currency} ${(minor / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleDateString() : "—";
}

export function formatDateTime(value: string | null | undefined) {
  return value ? new Date(value).toLocaleString() : "—";
}

/** Request helper that reports the server's error message and refreshes data. */
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function run(input: {
    url: string;
    method?: "POST" | "PATCH" | "DELETE";
    body?: unknown;
    message?: string;
    onDone?: () => void;
  }) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch(input.url, {
        method: input.method ?? "POST",
        headers: { "Content-Type": "application/json" },
        body: input.body === undefined ? undefined : JSON.stringify(input.body),
      });
      if (!response.ok) {
        setError(await readError(response));
        return false;
      }
      setNotice(input.message ?? "Saved");
      input.onDone?.();
      router.refresh();
      return true;
    } catch {
      setError("The request could not be completed.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, notice, run, setError };
}

export function ActionFeedback({
  error,
  notice,
}: {
  error: string | null;
  notice: string | null;
}) {
  if (!error && !notice) return null;
  return (
    <p
      className={`rounded-xl px-3 py-2 text-sm ${
        error ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
      }`}
    >
      {error ?? notice}
    </p>
  );
}

export function SubmitButton({
  busy,
  children,
  variant = "primary",
  disabled,
}: {
  busy: boolean;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={busy || disabled}
      className={
        variant === "primary"
          ? "rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
          : "rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-60"
      }
    >
      {busy ? "Working…" : children}
    </button>
  );
}

/** FormData → plain object; blank strings become undefined (omitted fields). */
export function formValues(form: HTMLFormElement) {
  const data = new FormData(form);
  const values: Record<string, unknown> = {};
  for (const [key, value] of data.entries()) {
    if (typeof value === "string" && value.trim() === "") continue;
    values[key] = value;
  }
  return values;
}

export function checked(form: HTMLFormElement, name: string) {
  const element = form.elements.namedItem(name);
  return element instanceof HTMLInputElement ? element.checked : false;
}
