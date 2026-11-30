"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { dirFor, t, type Locale } from "@/lib/i18n";

/** Navbar language icon: toggles between Arabic (default) and English. */
export function LocaleSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const next: Locale = locale === "ar" ? "en" : "ar";

  async function switchLocale() {
    setSaving(true);
    try {
      const response = await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
      if (response.ok) {
        document.documentElement.lang = next;
        document.documentElement.dir = dirFor(next);
      }
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      disabled={saving}
      aria-label={t(locale, "locale.switch")}
      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
      </svg>
    </button>
  );
}
