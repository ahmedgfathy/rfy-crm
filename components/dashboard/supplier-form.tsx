"use client";

import { useState } from "react";
import { readError } from "@/lib/client-api";
import type { SupplierDto } from "@/lib/dto";
import { SUPPLIER_STATUSES, SUPPLIER_TYPES, SUPPLIER_TYPE_LABELS } from "@/lib/logistics";

export function SupplierForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: SupplierDto | null;
  onCancel: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [type, setType] = useState(initial?.type ?? "SUPPLIER");
  const [name, setName] = useState(initial?.name ?? "");
  const [contactName, setContactName] = useState(initial?.contactName ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [taxNumber, setTaxNumber] = useState(initial?.taxNumber ?? "");
  const [status, setStatus] = useState(initial?.status ?? "ACTIVE");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const body = {
      type,
      name,
      contactName: contactName || undefined,
      email: email || undefined,
      phone: phone || undefined,
      address: address || undefined,
      taxNumber: taxNumber || undefined,
      status,
      notes: notes || undefined,
    };

    try {
      const response = await fetch(initial ? `/api/suppliers/${initial.id}` : "/api/suppliers", {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      await onSaved();
    } catch {
      setError("Could not save the supplier.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Provider type
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          >
            {SUPPLIER_TYPES.map((item) => (
              <option key={item} value={item}>
                {SUPPLIER_TYPE_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-slate-700">
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          >
            {SUPPLIER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm text-slate-700">
        Name *
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Contact name
          <input
            value={contactName}
            onChange={(event) => setContactName(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>
        <label className="block text-sm text-slate-700">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>
        <label className="block text-sm text-slate-700">
          Phone
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>
        <label className="block text-sm text-slate-700">
          Tax number
          <input
            value={taxNumber}
            onChange={(event) => setTaxNumber(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>
      </div>

      <label className="block text-sm text-slate-700">
        Address
        <textarea
          rows={2}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
        />
      </label>

      <label className="block text-sm text-slate-700">
        Internal notes
        <textarea
          rows={2}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
        />
      </label>

      {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-300 px-4 py-2 text-sm">
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save supplier"}
        </button>
      </div>
    </form>
  );
}
