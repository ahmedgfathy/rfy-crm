"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import {
  ActionFeedback,
  Empty,
  Field,
  Panel,
  SubmitButton,
  formValues,
  inputClass,
  useAction,
} from "@/components/shipments/panel-kit";
import { LabeledSelect } from "@/components/fleet/fleet-fields";
import { t, type Locale } from "@/lib/i18n";

type Warehouse = {
  id: string;
  code: string;
  name: string;
  location: string;
  type: string;
  capacityM3: number | null;
  status: string;
  notes: string | null;
};

export function WarehousesManager({
  locale,
  warehouses,
  canManage,
}: {
  locale: Locale;
  warehouses: Warehouse[];
  canManage: boolean;
}) {
  const action = useAction();
  const [editing, setEditing] = useState<Warehouse | null>(null);

  const typeOptions = [
    { value: "GENERAL", label: t(locale, "fleet.general") },
    { value: "BONDED", label: t(locale, "fleet.bonded") },
    { value: "CFS", label: t(locale, "fleet.cfs") },
    { value: "COLD", label: t(locale, "fleet.cold") },
  ];
  const statusOptions = [
    { value: "ACTIVE", label: t(locale, "fleet.active") },
    { value: "INACTIVE", label: t(locale, "fleet.inactive") },
  ];

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const done = await action.run({
      url: "/api/fleet/warehouses",
      body: formValues(form),
      message: t(locale, "fleet.warehouseAdded"),
    });
    if (done) form.reset();
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const done = await action.run({
      url: `/api/fleet/warehouses/${editing.id}`,
      method: "PATCH",
      body: formValues(event.currentTarget),
      message: t(locale, "fleet.warehouseUpdated"),
    });
    if (done) setEditing(null);
  }

  async function toggle(warehouse: Warehouse) {
    const deactivating = warehouse.status !== "INACTIVE";
    if (deactivating && !window.confirm(t(locale, "fleet.confirmDeactivateWarehouse"))) return;
    await action.run({
      url: `/api/fleet/warehouses/${warehouse.id}`,
      method: deactivating ? "DELETE" : "PATCH",
      body: deactivating
        ? undefined
        : {
            code: warehouse.code,
            name: warehouse.name,
            location: warehouse.location,
            type: warehouse.type,
            capacityM3: warehouse.capacityM3 ?? undefined,
            notes: warehouse.notes ?? undefined,
            status: "ACTIVE",
          },
      message: deactivating
        ? t(locale, "fleet.warehouseDeactivated")
        : t(locale, "fleet.warehouseUpdated"),
    });
  }

  const fields = (warehouse?: Warehouse) => (
    <>
      <Field label={t(locale, "fleet.code")}>
        <input name="code" required defaultValue={warehouse?.code} className={inputClass} />
      </Field>
      <Field label={t(locale, "fleet.name")}>
        <input name="name" required defaultValue={warehouse?.name} className={inputClass} />
      </Field>
      <Field label={t(locale, "fleet.location")}>
        <input name="location" required defaultValue={warehouse?.location} className={inputClass} />
      </Field>
      <LabeledSelect
        label={t(locale, "fleet.type")}
        name="type"
        defaultValue={warehouse?.type ?? "GENERAL"}
        options={typeOptions}
      />
      <Field label={t(locale, "fleet.capacityM3")}>
        <input
          name="capacityM3"
          type="number"
          min="0"
          step="0.01"
          defaultValue={warehouse?.capacityM3 ?? ""}
          className={inputClass}
        />
      </Field>
      <LabeledSelect
        label={t(locale, "fleet.status")}
        name="status"
        defaultValue={warehouse?.status ?? "ACTIVE"}
        options={statusOptions}
      />
      <Field label={t(locale, "fleet.notes")}>
        <input name="notes" defaultValue={warehouse?.notes ?? ""} className={inputClass} />
      </Field>
    </>
  );

  return (
    <div className="space-y-4">
      <ActionFeedback error={action.error} notice={action.notice} />

      <Panel
        title={t(locale, "fleet.warehousesTitle")}
        description={t(locale, "fleet.warehousesDesc")}
      >
        {warehouses.length === 0 ? (
          <Empty>{t(locale, "fleet.emptyWarehouses")}</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2 text-start">{t(locale, "fleet.code")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.name")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.location")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.type")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.capacityM3")}</th>
                  <th className="py-2 text-start">{t(locale, "fleet.status")}</th>
                  {canManage && <th className="py-2 text-start">{t(locale, "fleet.actions")}</th>}
                </tr>
              </thead>
              <tbody>
                {warehouses.map((warehouse) => {
                  const inactive = warehouse.status === "INACTIVE";
                  return (
                    <tr key={warehouse.id} className="border-t border-slate-100">
                      <td className="py-2 font-medium">{warehouse.code}</td>
                      <td className="py-2">{warehouse.name}</td>
                      <td className="py-2">{warehouse.location}</td>
                      <td className="py-2">
                        {typeOptions.find((option) => option.value === warehouse.type)?.label ??
                          warehouse.type}
                      </td>
                      <td className="py-2">{warehouse.capacityM3 ?? "—"}</td>
                      <td className="py-2">
                        <span
                          className={`rounded px-2 py-0.5 text-xs ${
                            inactive ? "bg-slate-100 text-slate-600" : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {inactive ? t(locale, "fleet.inactive") : t(locale, "fleet.active")}
                        </span>
                      </td>
                      {canManage && (
                        <td className="py-2">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => setEditing(warehouse)}
                              className="rounded border border-slate-300 px-2 py-1 text-xs"
                            >
                              {t(locale, "fleet.edit")}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggle(warehouse)}
                              className={`rounded border border-slate-300 px-2 py-1 text-xs ${
                                inactive ? "text-emerald-700" : "text-rose-600"
                              }`}
                            >
                              {inactive ? t(locale, "fleet.activate") : t(locale, "fleet.deactivate")}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {canManage && (
          <form onSubmit={create} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {fields()}
            <div className="sm:col-span-2 lg:col-span-4">
              <SubmitButton busy={action.busy}>{t(locale, "fleet.addWarehouse")}</SubmitButton>
            </div>
          </form>
        )}
      </Panel>

      {editing && (
        <Modal title={t(locale, "fleet.editWarehouse")} onClose={() => setEditing(null)}>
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
