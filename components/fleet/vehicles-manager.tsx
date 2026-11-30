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
import { VEHICLE_TYPES } from "@/lib/logistics";
import { t, type Locale, type MessageKey } from "@/lib/i18n";

type Vehicle = {
  id: string;
  plateNumber: string;
  type: string;
  ownership: string;
  status: string;
  capacityKg: number | null;
  registrationExpiry: Date | null;
  permitExpiry: Date | null;
  notes: string | null;
  supplierId: string | null;
  supplier: { name: string } | null;
};

export function VehiclesManager({
  locale,
  vehicles,
  suppliers,
  canManage,
}: {
  locale: Locale;
  vehicles: Vehicle[];
  suppliers: Array<{ id: string; name: string }>;
  canManage: boolean;
}) {
  const action = useAction();
  const [editing, setEditing] = useState<Vehicle | null>(null);

  const typeOptions = VEHICLE_TYPES.map((type) => ({
    value: type,
    label: t(locale, `fleet.vt.${type}` as MessageKey),
  }));
  const ownershipOptions = [
    { value: "OWNED", label: t(locale, "fleet.owned") },
    { value: "CONTRACTED", label: t(locale, "fleet.contracted") },
  ];
  const statusOptions = [
    { value: "ACTIVE", label: t(locale, "fleet.active") },
    { value: "INACTIVE", label: t(locale, "fleet.inactive") },
    { value: "MAINTENANCE", label: t(locale, "fleet.maintenance") },
  ];
  const providerOptions = supplierOptions(locale, suppliers);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const done = await action.run({
      url: "/api/fleet/vehicles",
      body: formValues(form),
      message: t(locale, "fleet.vehicleAdded"),
    });
    if (done) form.reset();
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const done = await action.run({
      url: `/api/fleet/vehicles/${editing.id}`,
      method: "PATCH",
      body: formValues(event.currentTarget),
      message: t(locale, "fleet.vehicleUpdated"),
    });
    if (done) setEditing(null);
  }

  async function archive(vehicle: Vehicle) {
    if (!window.confirm(t(locale, "fleet.confirmArchiveVehicle"))) return;
    await action.run({
      url: `/api/fleet/vehicles/${vehicle.id}`,
      method: "DELETE",
      message: t(locale, "fleet.vehicleArchived"),
    });
  }

  const fields = (vehicle?: Vehicle) => (
    <>
      <Field label={t(locale, "fleet.plate")}>
        <input
          name="plateNumber"
          required
          defaultValue={vehicle?.plateNumber}
          className={inputClass}
        />
      </Field>
      <LabeledSelect
        label={t(locale, "fleet.type")}
        name="type"
        defaultValue={vehicle?.type ?? "CONTAINER_TRUCK"}
        options={typeOptions}
      />
      <LabeledSelect
        label={t(locale, "fleet.ownership")}
        name="ownership"
        defaultValue={vehicle?.ownership ?? "OWNED"}
        options={ownershipOptions}
      />
      <LabeledSelect
        label={t(locale, "fleet.provider")}
        name="supplierId"
        defaultValue={vehicle?.supplierId ?? ""}
        options={providerOptions}
      />
      <Field label={t(locale, "fleet.capacityKg")}>
        <input
          name="capacityKg"
          type="number"
          min="0"
          step="0.01"
          defaultValue={vehicle?.capacityKg ?? ""}
          className={inputClass}
        />
      </Field>
      <Field label={t(locale, "fleet.registration")}>
        <input
          name="registrationExpiry"
          type="date"
          defaultValue={dateValue(vehicle?.registrationExpiry)}
          className={inputClass}
        />
      </Field>
      <Field label={t(locale, "fleet.permit")}>
        <input
          name="permitExpiry"
          type="date"
          defaultValue={dateValue(vehicle?.permitExpiry)}
          className={inputClass}
        />
      </Field>
      <LabeledSelect
        label={t(locale, "fleet.status")}
        name="status"
        defaultValue={vehicle?.status ?? "ACTIVE"}
        options={statusOptions}
      />
      <Field label={t(locale, "fleet.notes")}>
        <input name="notes" defaultValue={vehicle?.notes ?? ""} className={inputClass} />
      </Field>
    </>
  );

  return (
    <div className="space-y-4">
      <ActionFeedback error={action.error} notice={action.notice} />

      <Panel title={t(locale, "fleet.vehiclesTitle")} description={t(locale, "fleet.vehiclesDesc")}>
        {vehicles.length === 0 ? (
          <Empty>{t(locale, "fleet.emptyVehicles")}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2 text-start">{t(locale, "fleet.plate")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.type")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.ownership")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.provider")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.registration")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.permit")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.status")}</th>
                  {canManage && <th className="py-2 text-start">{t(locale, "fleet.actions")}</th>}
                </tr>
              </thead>
              <tbody>
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="border-t border-slate-100">
                    <td className="py-2 font-medium">{vehicle.plateNumber}</td>
                    <td className="py-2">
                      {t(locale, `fleet.vt.${vehicle.type}` as MessageKey)}
                    </td>
                    <td className="py-2">
                      {vehicle.ownership === "CONTRACTED"
                        ? t(locale, "fleet.contracted")
                        : t(locale, "fleet.owned")}
                    </td>
                    <td className="py-2">{vehicle.supplier?.name ?? "—"}</td>
                    <td className="py-2">{formatDate(vehicle.registrationExpiry?.toISOString() ?? null)}</td>
                    <td className="py-2">{formatDate(vehicle.permitExpiry?.toISOString() ?? null)}</td>
                    <td className="py-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">
                        {statusOptions.find((option) => option.value === vehicle.status)?.label ??
                          vehicle.status}
                      </span>
                    </td>
                    {canManage && (
                      <td className="py-2">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(vehicle)}
                            className="rounded border border-slate-300 px-2 py-1 text-xs"
                          >
                            {t(locale, "fleet.edit")}
                          </button>
                          <button
                            type="button"
                            onClick={() => archive(vehicle)}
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
              <SubmitButton busy={action.busy}>{t(locale, "fleet.addVehicle")}</SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      {editing && (
        <Modal title={t(locale, "fleet.editVehicle")} onClose={() => setEditing(null)}>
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
