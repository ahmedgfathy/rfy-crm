import { Suspense } from "react";
import { requirePageAuth } from "@/lib/auth";

async function ProfileContent() {
  const auth = await requirePageAuth("profile.view");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Your profile</h1>
        <p className="mt-1 text-sm text-gray-500">Account details and effective permissions.</p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">Name</dt>
            <dd className="mt-1 text-sm text-gray-900">{auth.user.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">Email</dt>
            <dd className="mt-1 text-sm text-gray-900">{auth.user.email}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">Roles</dt>
            <dd className="mt-1 text-sm text-gray-900">{auth.roles.join(", ") || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">Account status</dt>
            <dd className="mt-1 text-sm text-gray-900">{auth.user.isActive ? "Active" : "Disabled"}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="mb-3 text-lg font-semibold">Effective permissions</h2>
        <div className="flex flex-wrap gap-2">
          {auth.permissions.map((permission) => (
            <span key={permission} className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
              {permission}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading profile…</p>}>
      <ProfileContent />
    </Suspense>
  );
}
