"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import {
  ActionFeedback,
  Empty,
  Field,
  Panel,
  SubmitButton,
  formatDate,
  formValues,
  inputClass,
  useAction,
} from "@/components/shipments/panel-kit";
import { LabeledSelect, dateValue, supplierOptions } from "@/components/fleet/fleet-fields";
import { t, type Locale } from "@/lib/i18n";

type Driver = {
  id: string;
  name: string;
  phone: string | null;
  licenseNumber: string;
  licenseExpiry: Date | null;
  status: string;
  notes: string | null;
  supplierId: string | null;
  supplier: { name: string } | null;
};

export function DriversManager({
  locale,
  drivers,
  suppliers,
  canManage,
}: {
  locale: Locale;
  drivers: Driver[];
  suppliers: Array<{ id: string; name: string }>;
  canManage: boolean;
}) {
  const action = useAction();
  const [editing, setEditing] = useState<Driver | null>(null);

  const statusOptions = [
    { value: "ACTIVE", label: t(locale, "fleet.active") },
    { value: "INACTIVE", label: t(locale, "fleet.inactive") },
    { value: "SUSPENDED", label: t(locale, "fleet.suspended") },
  ];
  const providerOptions = supplierOptions(locale, suppliers);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const done = await action.run({
      url: "/api/fleet/drivers",
      body: formValues(form),
      message: t(locale, "fleet.driverAdded"),
    });
    if (done) form.reset();
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const done = await action.run({
      url: `/api/fleet/drivers/${editing.id}`,
      method: "PATCH",
      body: formValues(event.currentTarget),
      message: t(locale, "fleet.driverUpdated"),
    });
    if (done) setEditing(null);
  }

  async function archive(driver: Driver) {
    if (!window.confirm(t(locale, "fleet.confirmArchiveDriver"))) return;
    await action.run({
      url: `/api/fleet/drivers/${driver.id}`,
      method: "DELETE",
      message: t(locale, "fleet.driverArchived"),
    });
  }

  const fields = (driver?: Driver) => (
    <>
      <Field label={t(locale, "fleet.name")}>
        <input name="name" required defaultValue={driver?.name} className={inputClass} />
      </Field>
      <Field label={t(locale, "fleet.licence")}>
        <input
          name="licenseNumber"
          required
          defaultValue={driver?.licenseNumber}
          className={inputClass}
        />
      </Field>
      <Field label={t(locale, "fleet.phone")}>
        <input name="phone" defaultValue={driver?.phone ?? ""} className={inputClass} />
      </Field>
      <Field label={t(locale, "fleet.licenceExpiry")}>
        <input
          name="licenseExpiry"
          type="date"
          defaultValue={dateValue(driver?.licenseExpiry)}
          className={inputClass}
        />
      </Field>
      <LabeledSelect
        label={t(locale, "fleet.provider")}
        name="supplierId"
        defaultValue={driver?.supplierId ?? ""}
        options={providerOptions}
      />
      <LabeledSelect
        label={t(locale, "fleet.status")}
        name="status"
        defaultValue={driver?.status ?? "ACTIVE"}
        options={statusOptions}
      />
      <Field label={t(locale, "fleet.notes")}>
        <input name="notes" defaultValue={driver?.notes ?? ""} className={inputClass} />
      </Field>
    </>
  );

  return (
    <div className="space-y-4">
      <ActionFeedback error={action.error} notice={action.notice} />

      <Panel title={t(locale, "fleet.driversTitle")} description={t(locale, "fleet.driversDesc")}>
        {drivers.length === 0 ? (
          <Empty>{t(locale, "fleet.emptyDrivers")}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2 text-start">{t(locale, "fleet.name")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.licence")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.phone")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.licenceExpiry")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.provider")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.status")}</th>
                  {canManage && <th className="py-2 text-start">{t(locale, "fleet.actions")}</th>}
                </tr>
              </thead>
              <tbody>
                {drivers.map((driver) => (
                  <tr key={driver.id} className="border-t border-slate-100">
                    <td className="py-2 font-medium">{driver.name}</td>
                    <td className="py-2">{driver.licenseNumber}</td>
                    <td className="py-2">{driver.phone ?? "—"}</td>
                    <td className="py-2">{formatDate(driver.licenseExpiry?.toISOString() ?? null)}</td>
                    <td className="py-2">{driver.supplier?.name ?? "—"}</td>
                    <td className="py-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">
                        {statusOptions.find((option) => option.value === driver.status)?.label ??
                          driver.status}
                      </span>
                    </td>
                    {canManage && (
                      <td className="py-2">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(driver)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs"
                          >
                            {t(locale, "fleet.edit")}
                          </button>
                          <button
                            type="button"
                            onClick={() => archive(driver)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs text-rose-600"
                          >
                            {t(locale, "fleet.archive")}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {canManage && (
          <form onSubmit={create} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {fields()}
            <div className="sm:col-span-2 lg:col-span-4">
              <SubmitButton busy={action.busy}>{t(locale, "fleet.addDriver")}</SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      {editing && (
        <Modal title={t(locale, "fleet.editDriver")} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
            {fields(editing)}
            <div className="flex gap-2 sm:col-span-2">
              <SubmitButton busy={action.busy}>{t(locale, "fleet.save")}</SubmitButton>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                {t(locale, "fleet.cancel")}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
