import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-helpers";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "Admin — Audit Log",
};

export default async function AdminAuditLogsPage() {
  const session = await requireAdmin();

  const logs = await db.auditLog.findMany({
    orderBy: [{ createdAt: "desc" }],
    take: 100,
    include: { actor: { select: { email: true, name: true } } },
  });

  return (
    <AdminShell adminEmail={session.user.email}>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-900">
          Audit Log Aktivitas
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Catatan historis perubahan kategori, template, harga, moderasi, dan
          tindakan administratif.
        </p>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-2.5 md:hidden">
        {logs.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white px-4 py-8 text-center text-xs text-stone-500">
            Belum ada catatan audit log.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="space-y-1.5 rounded-2xl border border-stone-200 bg-white p-4 text-xs shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="break-all font-mono font-bold text-amber-800">
                  {log.action}
                </span>
                <span className="text-[10px] text-stone-500">
                  {log.createdAt.toLocaleString("id-ID")}
                </span>
              </div>
              <p className="break-all font-medium text-stone-900">
                {log.actor?.email ?? "System"}
              </p>
              <p className="text-stone-600">
                {log.entityType}
                {log.entityId ? ` (${log.entityId.slice(0, 8)}...)` : ""}
              </p>
              {log.metadata && (
                <pre className="overflow-x-auto rounded-lg bg-stone-50 p-2 font-mono text-[10px] text-stone-600">
                  {JSON.stringify(log.metadata, null, 2)}
                </pre>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 font-semibold">Aktor</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
                <th className="px-4 py-3 font-semibold">Entitas</th>
                <th className="px-4 py-3 font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                    Belum ada catatan audit log.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-stone-500">
                      {log.createdAt.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 font-medium text-stone-900">
                      {log.actor?.email ?? "System"}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-amber-800">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-stone-700">
                      {log.entityType}
                      {log.entityId ? ` (${log.entityId.slice(0, 8)}...)` : ""}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-stone-500">
                      {log.metadata ? JSON.stringify(log.metadata) : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
