"use client";

import { useState } from "react";
import { readError } from "@/lib/client-api";
import type { CustomerDto } from "@/lib/dto";
import { CUSTOMER_STATUSES, CUSTOMER_TYPES } from "@/lib/logistics";

type ContactInput = {
  name: string;
  title: string;
  email: string;
  phone: string;
  isPrimary: boolean;
};

type AddressInput = {
  type: "BILLING" | "SHIPPING";
  label: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isPrimary: boolean;
};

const emptyContact: ContactInput = {
  name: "",
  title: "",
  email: "",
  phone: "",
  isPrimary: false,
};

const emptyAddress: AddressInput = {
  type: "SHIPPING",
  label: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  isPrimary: false,
};

export function CustomerForm({
  initial,
  onCancel,
  onSaved,
}: {
  initial: CustomerDto | null;
  onCancel: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [type, setType] = useState(initial?.type ?? "COMPANY");
  const [name, setName] = useState(initial?.name ?? "");
  const [companyName, setCompanyName] = useState(initial?.companyName ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [taxNumber, setTaxNumber] = useState(initial?.taxNumber ?? "");
  const [commercialRegistration, setCommercialRegistration] = useState(
    initial?.commercialRegistration ?? "",
  );
  const [status, setStatus] = useState(initial?.status ?? "ACTIVE");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [contacts, setContacts] = useState<ContactInput[]>(
    initial?.contacts.map((contact) => ({
      name: contact.name,
      title: contact.title ?? "",
      email: contact.email ?? "",
      phone: contact.phone ?? "",
      isPrimary: contact.isPrimary,
    })) ?? [],
  );
  const [addresses, setAddresses] = useState<AddressInput[]>(
    initial?.addresses.map((address) => ({
      type: address.type === "BILLING" ? "BILLING" : "SHIPPING",
      label: address.label ?? "",
      line1: address.line1,
      line2: address.line2 ?? "",
      city: address.city ?? "",
      state: address.state ?? "",
      postalCode: address.postalCode ?? "",
      country: address.country ?? "",
      isPrimary: address.isPrimary,
    })) ?? [],
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const body = {
      type,
      name,
      companyName: companyName || undefined,
      email: email || undefined,
      phone: phone || undefined,
      taxNumber: taxNumber || undefined,
      commercialRegistration: commercialRegistration || undefined,
      status,
      notes: notes || undefined,
      contacts: contacts
        .filter((contact) => contact.name.trim())
        .map((contact) => ({
          name: contact.name,
          title: contact.title || undefined,
          email: contact.email || undefined,
          phone: contact.phone || undefined,
          isPrimary: contact.isPrimary,
        })),
      addresses: addresses
        .filter((address) => address.line1.trim())
        .map((address) => ({
          type: address.type,
          label: address.label || undefined,
          line1: address.line1,
          line2: address.line2 || undefined,
          city: address.city || undefined,
          state: address.state || undefined,
          postalCode: address.postalCode || undefined,
          country: address.country || undefined,
          isPrimary: address.isPrimary,
        })),
    };

    try {
      const response = await fetch(initial ? `/api/customers/${initial.id}` : "/api/customers", {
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
      setError("Could not save the customer.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Customer type
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          >
            {CUSTOMER_TYPES.map((item) => (
              <option key={item} value={item}>
                {item === "COMPANY" ? "Company" : "Individual"}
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
            {CUSTOMER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm text-slate-700">
        Display name *
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Company name
          <input
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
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
        <label className="block text-sm text-slate-700">
          Commercial registration
          <input
            value={commercialRegistration}
            onChange={(event) => setCommercialRegistration(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>
      </div>

      <label className="block text-sm text-slate-700">
        Internal notes
        <textarea
          rows={2}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
        />
      </label>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-slate-800">Contact persons</legend>
        {contacts.map((contact, index) => (
          <div key={index} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
            <input
              placeholder="Name"
              value={contact.name}
              onChange={(event) =>
                setContacts((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, name: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="Title"
              value={contact.title}
              onChange={(event) =>
                setContacts((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, title: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="Email"
              value={contact.email}
              onChange={(event) =>
                setContacts((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, email: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="Phone"
              value={contact.phone}
              onChange={(event) =>
                setContacts((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, phone: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={contact.isPrimary}
                onChange={(event) =>
                  setContacts((current) =>
                    current.map((item, i) =>
                      i === index ? { ...item, isPrimary: event.target.checked } : item,
                    ),
                  )
                }
              />
              Primary contact
            </label>
            <button
              type="button"
              onClick={() => setContacts((current) => current.filter((_, i) => i !== index))}
              className="justify-self-start rounded border border-rose-200 px-2 py-1 text-xs text-rose-700"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setContacts((current) => [...current, { ...emptyContact }])}
          className="rounded border border-slate-300 px-3 py-1 text-xs text-slate-700"
        >
          Add contact
        </button>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold text-slate-800">Addresses</legend>
        {addresses.map((address, index) => (
          <div key={index} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
            <select
              value={address.type}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index
                      ? { ...item, type: event.target.value as AddressInput["type"] }
                      : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            >
              <option value="SHIPPING">Shipping</option>
              <option value="BILLING">Billing</option>
            </select>
            <input
              placeholder="Label (e.g. Head office)"
              value={address.label}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, label: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="Address line 1 *"
              value={address.line1}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, line1: event.target.value } : item,
                  ),
                )
              }
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="Address line 2"
              value={address.line2}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, line2: event.target.value } : item,
                  ),
                )
              }
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="City"
              value={address.city}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, city: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="State"
              value={address.state}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, state: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="Postal code"
              value={address.postalCode}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, postalCode: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              placeholder="Country"
              value={address.country}
              onChange={(event) =>
                setAddresses((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, country: event.target.value } : item,
                  ),
                )
              }
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={address.isPrimary}
                onChange={(event) =>
                  setAddresses((current) =>
                    current.map((item, i) =>
                      i === index ? { ...item, isPrimary: event.target.checked } : item,
                    ),
                  )
                }
              />
              Primary address
            </label>
            <button
              type="button"
              onClick={() => setAddresses((current) => current.filter((_, i) => i !== index))}
              className="justify-self-start rounded border border-rose-200 px-2 py-1 text-xs text-rose-700"
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setAddresses((current) => [...current, { ...emptyAddress }])}
          className="rounded border border-slate-300 px-3 py-1 text-xs text-slate-700"
        >
          Add address
        </button>
      </fieldset>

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
          {saving ? "Saving…" : "Save customer"}
        </button>
      </div>
    </form>
  );
}
