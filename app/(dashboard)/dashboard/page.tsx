import { Suspense } from "react";
import { requirePageAuth } from "@/lib/auth";
import { getDashboardStats } from "@/lib/data/dashboard";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

async function Overview() {
  const auth = await requirePageAuth();
  const stats = await getDashboardStats(auth);
  const firstName = auth.user.name?.split(" ")[0] || auth.user.email;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Signed in as {firstName} · Roles: {auth.roles.join(", ") || "none"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Users" value={stats.userCount} />
        <StatCard label="Roles" value={stats.roleCount} />
        <StatCard label="Permissions" value={stats.permissionCount} />
      </div>

      {stats.recentAudit.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold">Recent activity</h2>
          <ul className="divide-y divide-gray-100 text-sm">
            {stats.recentAudit.map((log) => (
              <li key={log.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <strong>{log.action}</strong> · {log.email}
                </span>
                <span className="text-gray-500">{new Date(log.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm text-blue-900">
        <h2 className="mb-2 font-semibold">Security model</h2>
        <p>
          Sessions are server-side with HttpOnly cookies, passwords are hashed with Argon2id,
          and every API request re-checks permissions on the server before touching data.
        </p>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">Loading overview…</p>}>
      <Overview />
    </Suspense>
  );
}
