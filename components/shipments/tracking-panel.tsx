"use client";

import { useState } from "react";
import type { ShipmentDto } from "@/lib/dto";
import {
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STATUS_TONES,
  SHIPMENT_STATUS_TRANSITIONS,
  isShipmentStatus,
} from "@/lib/logistics";
import type { ShipmentWorkspace } from "@/lib/workspace-dto";
import { StatusBadge } from "@/components/ui/status-badge";
import type { WorkspacePermissions } from "@/components/shipments/shipment-workspace";
import {
  ActionFeedback,
  Field,
  Panel,
  SubmitButton,
  formatDateTime,
  formValues,
  inputClass,
  useAction,
} from "@/components/shipments/panel-kit";

const CATEGORIES = ["ALL", "GENERAL", "FREIGHT", "CUSTOMS", "TRANSPORT", "WAREHOUSE", "DOCUMENTS", "FINANCE"];

export function TrackingPanel({
  shipment,
  workspace,
  permissions,
}: {
  shipment: ShipmentDto;
  workspace: ShipmentWorkspace;
  permissions: WorkspacePermissions;
}) {
  const statusAction = useAction();
  const eventAction = useAction();
  const [category, setCategory] = useState("ALL");

  const nextStatuses = isShipmentStatus(shipment.status)
    ? SHIPMENT_STATUS_TRANSITIONS[shipment.status]
    : [];

  const events =
    category === "ALL"
      ? workspace.events
      : workspace.events.filter((event) => event.category === category);

  async function changeStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    const done = await statusAction.run({
      url: `/api/shipments/${shipment.id}/status`,
      body: { ...values, isCustomerVisible: true },
      message: "Status updated",
    });
    if (done) event.currentTarget.reset();
  }

  async function addEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = formValues(event.currentTarget);
    const done = await eventAction.run({
      url: `/api/shipments/${shipment.id}/events`,
      body: values,
      message: "Event added",
    });
    if (done) event.currentTarget.reset();
  }

  return (
    <div className="space-y-5">
      {(permissions.manageStatus || permissions.manageDocuments) && (
        <div className="grid gap-5 lg:grid-cols-2">
          {permissions.manageStatus && (
            <Panel title="Overall job status" description="This is the job milestone only; freight, customs, transport and finance have their own dimensions.">
              {nextStatuses.length === 0 ? (
                <p className="text-sm text-slate-500">
                  This job is in a terminal state. No further status changes are allowed.
                </p>
              ) : (
                <form onSubmit={changeStatus} className="space-y-3">
                  <Field label="New status">
                    <select name="status" required className={inputClass}>
                      {nextStatuses.map((status) => (
                        <option key={status} value={status}>
                          {SHIPMENT_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Location">
                    <input name="location" className={inputClass} />
                  </Field>
                  <Field label="Note">
                    <input name="description" className={inputClass} />
                  </Field>
                  <ActionFeedback error={statusAction.error} notice={statusAction.notice} />
                  <SubmitButton busy={statusAction.busy}>Update status</SubmitButton>
                </form>
              )}
            </Panel>
          )}

          {permissions.manageDocuments && (
            <Panel title="Add tracking event" description="Every operational change is recorded; customer visibility is opt-in.">
              <form onSubmit={addEvent} className="space-y-3">
                <Field label="Description">
                  <input name="description" required className={inputClass} />
                </Field>
                <Field label="Category">
                  <select name="category" className={inputClass} defaultValue="GENERAL">
                    {CATEGORIES.filter((item) => item !== "ALL").map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Location">
                  <input name="location" className={inputClass} />
                </Field>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input type="checkbox" name="isCustomerVisible" />
                  Visible to the customer
                </label>
                <ActionFeedback error={eventAction.error} notice={eventAction.notice} />
                <SubmitButton busy={eventAction.busy} variant="secondary">
                  Add event
                </SubmitButton>
              </form>
            </Panel>
          )}
        </div>
      )}

      <Panel
        title="Unified operational timeline"
        description={`${workspace.events.length} events across freight, customs, transport, documents, warehouse and finance.`}
        actions={
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            aria-label="Filter by category"
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item === "ALL" ? "All categories" : item}
              </option>
            ))}
          </select>
        }
      >
        {events.length === 0 ? (
          <p className="text-sm text-slate-500">No events in this category.</p>
        ) : (
          <ol className="space-y-4">
            {events.map((event) => (
              <li key={event.id} className="border-l-2 border-blue-200 pl-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {event.category}
                  </span>
                  {event.status && (
                    <StatusBadge
                      label={event.status.replaceAll("_", " ").toLowerCase()}
                      tone={SHIPMENT_STATUS_TONES[event.status as keyof typeof SHIPMENT_STATUS_TONES] ?? "neutral"}
                    />
                  )}
                  <span className="text-xs text-slate-500">{formatDateTime(event.eventAt)}</span>
                  {event.location && <span className="text-xs text-slate-500">· {event.location}</span>}
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {event.isCustomerVisible ? "Customer visible" : "Internal"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-900">{event.description}</p>
                <p className="text-xs text-slate-500">
                  {event.source.replaceAll("_", " ").toLowerCase()}
                  {event.createdByEmail ? ` · ${event.createdByEmail}` : ""}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
