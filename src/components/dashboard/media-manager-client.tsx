"use client";

import { useRef, useState } from "react";
import { Check, Copy, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { uploadImageToNeon } from "@/modules/templates/upload-client";

export interface MediaAssetItem {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  purpose: string | null;
  createdAt: string;
}

export function MediaManagerClient({
  initialAssets,
  storageBackend = "neon_postgres",
}: {
  initialAssets: MediaAssetItem[];
  storageBackend?: "neon_object_storage" | "neon_postgres";
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [assets, setAssets] = useState<MediaAssetItem[]>(initialAssets);
  const [isUploading, setIsUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const result = await uploadImageToNeon(file, "media_library");
      if (result.asset) {
        setAssets((prev) => [
          {
            id: result.asset!.id,
            url: result.asset!.url,
            fileName: result.asset!.fileName,
            mimeType: result.asset!.mimeType,
            sizeBytes: result.asset!.sizeBytes,
            purpose: "media_library",
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      } else {
        setError(result.error ?? "Gagal mengunggah media.");
      }
    } catch {
      setError("Gagal mengunggah media ke Neon.");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(asset: MediaAssetItem) {
    if (!confirm(`Hapus file "${asset.fileName}" dari penyimpanan Neon?`)) return;
    setError(null);
    try {
      const res = await fetch(`/api/media/${asset.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? "Gagal menghapus file.");
        return;
      }
      setAssets((prev) => prev.filter((item) => item.id !== asset.id));
    } catch {
      setError("Koneksi gagal saat menghapus file.");
    }
  }

  function handleCopy(asset: MediaAssetItem) {
    navigator.clipboard?.writeText(asset.url).catch(() => {});
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-stone-900">
              {storageBackend === "neon_object_storage"
                ? "Unggah Foto ke Neon Object Storage"
                : "Unggah Foto (Mode Fallback PostgreSQL)"}
            </p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                storageBackend === "neon_object_storage"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {storageBackend === "neon_object_storage"
                ? "Object Storage Aktif"
                : "PostgreSQL Fallback"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-stone-500">
            Format didukung: JPG, PNG, WebP, GIF (maks. 4 MB per file, dikompres otomatis).
          </p>
        </div>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.jfif,.png,.webp,.gif"
            className="hidden"
            onChange={handleUpload}
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {isUploading ? "Mengunggah..." : "Upload Foto Baru"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {assets.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
          Belum ada file media yang Anda unggah.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] bg-stone-100">
                {asset.mimeType.startsWith("image/") ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={asset.url}
                    alt={asset.fileName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-stone-500">
                    {asset.mimeType}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <p className="truncate text-xs font-semibold text-stone-900">
                  {asset.fileName}
                </p>
                <p className="mt-0.5 text-[11px] text-stone-500">
                  {(asset.sizeBytes / 1024).toFixed(1)} KB
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(asset)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-[11px] font-medium text-stone-700 hover:bg-stone-50"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Salin URL
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    aria-label={`Hapus ${asset.fileName}`}
                    className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
