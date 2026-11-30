"use client";

import { useCallback, useState } from "react";
import type { UserDto } from "@/lib/dto";

type RoleOption = { id: string; name: string };

type Props = {
  initialUsers: UserDto[];
  initialTotal: number;
  initialPage: number;
  roles: RoleOption[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canAssignRoles: boolean;
  currentUserId: string;
};

async function readError(response: Response) {
  const payload = await response.json().catch(() => null);
  return payload?.error?.message ?? "Request failed.";
}

export function UsersManager({
  initialUsers,
  initialTotal,
  initialPage,
  roles,
  canCreate,
  canUpdate,
  canDelete,
  canAssignRoles,
  currentUserId,
}: Props) {
  const [users, setUsers] = useState<UserDto[]>(initialUsers);
  const [page, setPage] = useState(initialPage);
  const [total, setTotal] = useState(initialTotal);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<UserDto | "new" | null>(null);

  const load = useCallback(
    async (nextPage: number, searchTerm = search) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          pageSize: "10",
          ...(searchTerm ? { search: searchTerm } : {}),
        });
        const response = await fetch(`/api/users?${params}`);
        if (!response.ok) {
          setError(await readError(response));
          return;
        }
        const payload = await response.json();
        setUsers(payload.data);
        setTotal(payload.pagination.total);
        setPage(nextPage);
      } catch {
        setError("Could not load users.");
      } finally {
        setLoading(false);
      }
    },
    [search],
  );

  async function remove(user: UserDto) {
    if (!window.confirm(`Delete ${user.email}? This cannot be undone.`)) return;
    setError(null);
    try {
      const response = await fetch(`/api/users/${user.id}`, { method: "DELETE" });
      if (!response.ok) {
        setError(await readError(response));
        return;
      }
      await load(page);
    } catch {
      setError("Could not delete the user.");
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const term = searchInput.trim();
              setSearch(term);
              void load(1, term);
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search email or name"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
              Search
            </button>
          </form>

          {canCreate && (
            <button
              onClick={() => setEditing("new")}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              New user
            </button>
          )}
        </div>
      </div>

      {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm text-slate-800">
          <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">User</th>
              <th className="px-4 py-3 font-semibold">Roles</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">Loading…</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">No users found.</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <div className="font-medium">{user.name || user.email}</div>
                    <div className="text-xs text-slate-500">{user.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.length ? (
                        user.roles.map((role) => (
                          <span key={role} className="rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700">
                            {role}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">No roles</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={user.isActive ? "text-emerald-700" : "text-rose-700"}>
                      {user.isActive ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      {canUpdate && (
                        <button
                          onClick={() => setEditing(user)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-50"
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && user.id !== currentUserId && (
                        <button
                          onClick={() => void remove(user)}
                          className="rounded border border-rose-200 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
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

      <div className="flex items-center gap-3 text-sm text-slate-600">
        <button
          disabled={page <= 1}
          onClick={() => void load(page - 1)}
          className="rounded border border-slate-300 px-3 py-1 disabled:opacity-50"
        >
          Previous
        </button>
        <span>Page {page} · {total} users</span>
        <button
          disabled={page * 10 >= total}
          onClick={() => void load(page + 1)}
          className="rounded border border-slate-300 px-3 py-1 disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {editing && (
        <UserForm
          key={editing === "new" ? "new" : editing.id}
          roles={roles}
          canAssignRoles={canAssignRoles}
          currentUserId={currentUserId}
          initial={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load(page);
          }}
        />
      )}
    </section>
  );
}

function UserForm({
  initial,
  roles,
  canAssignRoles,
  currentUserId,
  onCancel,
  onSaved,
}: {
  initial: UserDto | null;
  roles: RoleOption[];
  canAssignRoles: boolean;
  currentUserId: string;
  onCancel: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [email, setEmail] = useState(initial?.email ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [roleIds, setRoleIds] = useState<string[]>(initial?.roleIds ?? []);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const body: Record<string, unknown> = {};
    if (!initial) {
      body.email = email;
      body.password = password;
      if (name) body.name = name;
      if (canAssignRoles) body.roleIds = roleIds;
    } else {
      if (email !== initial.email) body.email = email;
      if (name !== (initial.name ?? "")) body.name = name || null;
      if (password) body.password = password;
      if (isActive !== initial.isActive) body.isActive = isActive;
      if (canAssignRoles) body.roleIds = roleIds;
    }

    if (Object.keys(body).length === 0) {
      setSaving(false);
      onCancel();
      return;
    }

    try {
      const response = await fetch(initial ? `/api/users/${initial.id}` : "/api/users", {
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
      setError("Could not save the user.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={submit} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">
          {initial ? `Edit ${initial.email}` : "Create user"}
        </h2>

        <label className="block text-sm text-slate-700">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>

        <label className="block text-sm text-slate-700">
          Name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>

        <label className="block text-sm text-slate-700">
          {initial ? "New password (leave blank to keep)" : "Password (min. 12 characters)"}
          <input
            type="password"
            required={!initial}
            minLength={initial ? undefined : 12}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-slate-900"
          />
        </label>

        {initial && (
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              disabled={initial.id === currentUserId}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            Active
          </label>
        )}

        {canAssignRoles && (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-700">Roles</legend>
            {roles.map((role) => (
              <label key={role.id} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={roleIds.includes(role.id)}
                  onChange={(event) =>
                    setRoleIds((current) =>
                      event.target.checked
                        ? [...current, role.id]
                        : current.filter((id) => id !== role.id),
                    )
                  }
                />
                {role.name}
              </label>
            ))}
          </fieldset>
        )}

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
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
