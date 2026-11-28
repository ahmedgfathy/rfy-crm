"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton({
  label = "Sign out",
  pendingLabel = "Signing out…",
}: {
  label?: string;
  pendingLabel?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="whitespace-nowrap rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
    >
      {loading ? pendingLabel : label}
    </button>
  );
}
