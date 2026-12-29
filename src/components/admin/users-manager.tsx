"use client";

import { useState } from "react";

interface UserRow {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: string;
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  invitationCount: number;
  orderCount: number;
  createdAt: string;
}

export function UsersManager({ initialUsers }: { initialUsers: UserRow[] }) {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [query, setQuery] = useState("");

  const filtered = users.filter((u) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      (u.name ?? "").toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  async function toggleUserStatus(user: UserRow) {
    const nextStatus = user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, status: nextStatus }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
    }
  }

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari nama atau email pelanggan..."
        className="w-full max-w-sm rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
      />

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {filtered.map((u) => (
          <div
            key={u.id}
            className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-4 text-xs shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-stone-900">
                  {u.name ?? "Tanpa Nama"}
                </p>
                <p className="break-all text-[11px] text-stone-500">{u.email}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  u.status === "ACTIVE"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {u.status}
              </span>
            </div>

            <div className="flex items-center justify-between text-stone-600">
              <span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-700">
                {u.role}
              </span>
              <span>
                {u.invitationCount} undangan &middot; {u.orderCount} pesanan
              </span>
            </div>

            {u.role !== "ADMIN" && (
              <div className="border-t border-stone-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => toggleUserStatus(u)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  {u.status === "ACTIVE" ? "Tangguhkan Akun" : "Aktifkan Akun"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Pelanggan</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Aktivitas</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">
                      {u.name ?? "Tanpa Nama"}
                    </p>
                    <p className="text-stone-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-stone-600">{u.role}</td>
                  <td className="px-4 py-3 text-stone-600">
                    {u.invitationCount} undangan &middot; {u.orderCount} pesanan
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        u.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== "ADMIN" && (
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u)}
                        className="rounded-lg border border-stone-300 px-3 py-1 text-[11px] font-medium hover:bg-stone-50"
                      >
                        {u.status === "ACTIVE" ? "Tangguhkan" : "Aktifkan"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
