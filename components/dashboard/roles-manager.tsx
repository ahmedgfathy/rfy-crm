"use client";

import { useCallback, useState } from "react";
import type { RoleDto } from "@/lib/dto";

type PermissionOption = { key: string; description: string };

type Props = {
  initialRoles: RoleDto[];
  permissions: PermissionOption[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
};

async function readError(response: Response) {
  const payload = await response.json().catch(() => null);
  return payload?.error?.message ?? "Request failed.";
}

export function RolesManager({ initialRoles, permissions, canCreate, canUpdate, canDelete }: Props) {
  const [roles, setRoles] = useState<RoleDto[]>(initialRoles);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<RoleDto | "new" | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/roles");
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      const payload = await response.json();
      setRoles(payload.data);
    } catch {
      setError("Could not load roles.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function remove(role: RoleDto) {
    if (!window.confirm(`Delete role ${role.name}?`)) return;
    try {
      const response = await fetch(`/api/roles/${role.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      await load();
    } catch {
      setError("Could not delete the role.");
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex justify-end">
        {canCreate && (
          <button
            onClick={() => setEditing("new")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            New role
          </button>
        )}
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-left text-sm text-gray-800">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Permissions</th>
              <th className="px-4 py-3">Users</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-500">Loading…</td>
              </tr>
            ) : (
              roles.map((role) => (
                <tr key={role.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    <div className="font-medium">{role.name}</div>
                    <div className="text-xs text-gray-500">{role.description || "—"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex max-w-md flex-wrap gap-1">
                      {role.permissions.map((permission) => (
                        <span key={permission} className="rounded-full bg-gray-100 px-2 py-1 text-xs">
                          {permission}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">{role.userCount}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {canUpdate && role.name !== "ADMIN" && (
                        <button
                          onClick={() => setEditing(role)}
                          className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50"
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && !role.isSystem && role.userCount === 0 && (
                        <button
                          onClick={() => void remove(role)}
                          className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <RoleForm
          key={editing === "new" ? "new" : editing.id}
          permissions={permissions}
          initial={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load();
          }}
        />
      )}
    </section>
  );
}

function RoleForm({
  initial,
  permissions,
  onCancel,
  onSaved,
}: {
  initial: RoleDto | null;
  permissions: PermissionOption[];
  onCancel: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [selected, setSelected] = useState<string[]>(initial?.permissions ?? []);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const body = initial
      ? { description: description || null, permissionKeys: selected }
      : { name, description: description || undefined, permissionKeys: selected };

    try {
      const response = await fetch(initial ? `/api/roles/${initial.id}` : "/api/roles", {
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
      setError("Could not save the role.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900">{initial ? `Edit ${initial.name}` : "Create role"}</h2>

        {!initial && (
          <label className="block text-sm text-gray-700">
            Name (uppercase, e.g. SUPPORT)
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value.toUpperCase())}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
            />
          </label>
        )}

        <label className="block text-sm text-gray-700">
          Description
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-gray-700">Permissions</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {permissions.map((permission) => (
              <label key={permission.key} className="flex items-start gap-2 text-xs text-gray-700">
                <input
                  type="checkbox"
                  checked={selected.includes(permission.key)}
                  onChange={(event) =>
                    setSelected((current) =>
                      event.target.checked
                        ? [...current, permission.key]
                        : current.filter((key) => key !== permission.key),
                    )
                  }
                  className="mt-0.5"
                />
                <span>
                  <span className="block font-medium">{permission.key}</span>
                  <span className="text-gray-500">{permission.description}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCancel} className="rounded-lg border border-gray-300 px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
