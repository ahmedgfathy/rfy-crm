"use client";

import { useEffect } from "react";
import { LOCALE_COOKIE, dirFor, normalizeLocale } from "@/lib/i18n";

/** Applies the saved locale to <html lang/dir>; Arabic is the server-rendered default. */
export function LocaleAttributes() {
  useEffect(() => {
    const saved = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${LOCALE_COOKIE}=`))
      ?.split("=")[1];
    const locale = normalizeLocale(saved);

    document.documentElement.lang = locale;
    document.documentElement.dir = dirFor(locale);
  }, []);

  return null;
}
