"use client";

import { useState } from "react";
import { Loader2, Plus, Power, Trash2 } from "lucide-react";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
  sortOrder: number;
  templateCount: number;
  invitationCount: number;
}

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const [categories, setCategories] = useState<CategoryRow[]>(initialCategories);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(10);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          sortOrder,
          status: "ACTIVE",
        }),
      });
      const payload = (await res.json()) as {
        error?: string;
        category?: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          status: CategoryRow["status"];
          sortOrder: number;
        };
      };
      if (!res.ok || !payload.category) {
        setFeedback(payload.error ?? "Gagal menambah kategori.");
      } else {
        setCategories((prev) => [
          ...prev,
          { ...payload.category!, templateCount: 0, invitationCount: 0 },
        ]);
        setName("");
        setDescription("");
        setFeedback("Kategori baru berhasil ditambahkan.");
      }
    } catch {
      setFeedback("Koneksi gagal.");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleStatus(cat: CategoryRow) {
    const nextStatus = cat.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const res = await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: cat.id,
        name: cat.name,
        description: cat.description ?? "",
        status: nextStatus,
        sortOrder: cat.sortOrder,
      }),
    });
    if (res.ok) {
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, status: nextStatus } : c))
      );
    }
  }

  async function handleArchive(cat: CategoryRow) {
    const res = await fetch(`/api/admin/categories?id=${cat.id}`, {
      method: "DELETE",
    });
    const payload = (await res.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
    };
    if (!res.ok) {
      setFeedback(payload.error ?? "Gagal mengarsipkan kategori.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    setFeedback(payload.message ?? "Kategori diarsipkan.");
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:grid-cols-12"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama kategori baru (mis. Peresmian)"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-4"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Deskripsi singkat kategori..."
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-5"
        />
        <input
          type="number"
          min={0}
          value={sortOrder}
          onChange={(e) => setSortOrder(Number(e.target.value))}
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm sm:col-span-1"
          title="Urutan"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800 sm:col-span-2"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          Tambah
        </button>
      </form>

      {feedback && (
        <div className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-700">
          {feedback}
        </div>
      )}

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold text-stone-400">
                    #{cat.sortOrder}
                  </span>
                  <p className="truncate text-sm font-bold text-stone-900">
                    {cat.name}
                  </p>
                </div>
                <p className="mt-0.5 truncate font-mono text-[11px] text-stone-500">
                  /{cat.slug}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  cat.status === "ACTIVE"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-200 text-stone-700"
                }`}
              >
                {cat.status}
              </span>
            </div>

            <p className="mt-2.5 text-xs text-stone-600">
              {cat.templateCount} template &middot; {cat.invitationCount} undangan
            </p>

            <div className="mt-3 flex items-center gap-2 border-t border-stone-100 pt-3">
              <button
                type="button"
                onClick={() => handleToggleStatus(cat)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                <Power className="h-3.5 w-3.5" />
                {cat.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
              </button>
              <button
                type="button"
                onClick={() => handleArchive(cat)}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                title="Arsipkan (jika tanpa relasi)"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Arsipkan
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-stone-200 bg-stone-50 text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Urutan</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Relasi</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3 font-mono text-stone-500">
                    #{cat.sortOrder}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">{cat.name}</p>
                    <p className="font-mono text-[11px] text-stone-500">
                      /{cat.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {cat.templateCount} template &middot; {cat.invitationCount}{" "}
                    undangan
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        cat.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {cat.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(cat)}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
                      >
                        <Power className="h-3 w-3" />
                        {cat.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleArchive(cat)}
                        className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                        title="Arsipkan (jika tanpa relasi)"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
