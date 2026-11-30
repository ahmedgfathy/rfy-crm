"use client";

import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_TYPES,
  DOCUMENT_TYPE_LABELS,
  DOCUMENT_VALIDATION_LABELS,
  DOCUMENT_VALIDATION_STATUSES,
  type DocumentType,
} from "@/lib/logistics";
import type { ShipmentWorkspace } from "@/lib/workspace-dto";
import type { WorkspacePermissions } from "@/components/shipments/shipment-workspace";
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

export function DocumentsPanel({
  workspace,
  permissions,
}: {
  workspace: ShipmentWorkspace;
  permissions: WorkspacePermissions;
}) {
  const addAction = useAction();
  const updateAction = useAction();
  const deleteAction = useAction();
  const shipmentId = workspace.shipment.id;

  async function addDocument(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = formValues(form);
    const done = await addAction.run({
      url: `/api/shipments/${shipmentId}/documents`,
      body: values,
      message: "Document recorded",
    });
    if (done) form.reset();
  }

  return (
    <div className="space-y-5">
      <Panel
        title="Document checklist"
        description="Required documents come from direction, transport mode and configured commodity requirements."
      >
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">
            {DOCUMENT_STATUS_LABELS[workspace.documentCheck.status as keyof typeof DOCUMENT_STATUS_LABELS] ??
              workspace.documentCheck.status}
          </span>
          <span className="text-slate-500">
            {workspace.documentCheck.required.length} required ·{" "}
            {workspace.documentCheck.missing.length} missing ·{" "}
            {workspace.documentCheck.invalid.length} invalid
          </span>
        </div>
        <ul className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {workspace.documentCheck.required.map((type) => {
            const document = workspace.documents.find((entry) => entry.type === type);
            const tone = !document
              ? "text-amber-700"
              : document.validationStatus === "VALID"
                ? "text-emerald-700"
                : "text-rose-700";
            return (
              <li key={type} className="flex items-center justify-between rounded border border-slate-200 px-3 py-2">
                <span>{DOCUMENT_TYPE_LABELS[type as DocumentType] ?? type}</span>
                <span className={tone}>
                  {document ? document.validationStatus.toLowerCase() : "missing"}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel
        title="Document records"
        description="Metadata and an internal file reference. Uploaded files must be served through an authorised route."
      >
        {workspace.documents.length === 0 ? (
          <Empty>No documents recorded for this shipment.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-2">Type</th>
                  <th className="py-2">Reference</th>
                  <th className="py-2">Issued</th>
                  <th className="py-2">Expires</th>
                  <th className="py-2">Validation</th>
                  <th className="py-2">Added by</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {workspace.documents.map((document) => (
                  <tr key={document.id} className="border-t border-slate-100">
                    <td className="py-2">{DOCUMENT_TYPE_LABELS[document.type as DocumentType] ?? document.type}</td>
                    <td className="py-2">{document.reference ?? "—"}</td>
                    <td className="py-2">{formatDate(document.issueDate)}</td>
                    <td className="py-2">{formatDate(document.expiryDate)}</td>
                    <td className="py-2">
                      <select
                        defaultValue={document.validationStatus}
                        disabled={!permissions.manageDocuments}
                        onChange={async (event) => {
                          await updateAction.run({
                            url: `/api/documents/${document.id}`,
                            method: "PATCH",
                            body: { validationStatus: event.target.value },
                            message: "Document updated",
                          });
                        }}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        {DOCUMENT_VALIDATION_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {DOCUMENT_VALIDATION_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 text-slate-500">{document.uploadedByName ?? "—"}</td>
                    <td className="py-2 text-right">
                      {permissions.deleteDocuments && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm("Archive this document record?")) return;
                            void deleteAction.run({
                              url: `/api/documents/${document.id}`,
                              method: "DELETE",
                              message: "Document archived",
                            });
                          }}
                          className="rounded border border-rose-200 px-2 py-1 text-xs text-rose-700"
                        >
                          Archive
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <ActionFeedback error={updateAction.error} notice={updateAction.notice} />
        <ActionFeedback error={deleteAction.error} notice={deleteAction.notice} />

        {permissions.manageDocuments && (
          <form onSubmit={addDocument} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Type">
              <select name="type" required className={inputClass}>
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {DOCUMENT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Reference">
              <input name="reference" className={inputClass} />
            </Field>
            <Field label="Validation">
              <select name="validationStatus" className={inputClass}>
                {DOCUMENT_VALIDATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {DOCUMENT_VALIDATION_LABELS[status]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Issue date">
              <input name="issueDate" type="date" className={inputClass} />
            </Field>
            <Field label="Expiry date">
              <input name="expiryDate" type="date" className={inputClass} />
            </Field>
            <Field label="File storage reference" hint="Internal path or document system reference">
              <input name="fileReference" className={inputClass} />
            </Field>
            <Field label="Link to customs case">
              <select name="customsCaseId" className={inputClass} defaultValue="">
                <option value="">Not linked</option>
                {workspace.customsCase && (
                  <option value={workspace.customsCase.id}>{workspace.customsCase.reference}</option>
                )}
              </select>
            </Field>
            <Field label="Link to transport order">
              <select name="transportOrderId" className={inputClass} defaultValue="">
                <option value="">Not linked</option>
                {workspace.transportOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.reference}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Notes">
              <input name="notes" className={inputClass} />
            </Field>
            <div className="sm:col-span-2 lg:col-span-3">
              <ActionFeedback error={addAction.error} notice={addAction.notice} />
              <SubmitButton busy={addAction.busy}>Record document</SubmitButton>
            </div>
          </form>
        )}
      </Panel>
    </div>
  );
}
