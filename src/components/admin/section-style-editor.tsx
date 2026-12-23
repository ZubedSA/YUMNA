"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Paintbrush, Trash2 } from "lucide-react";
import { uploadImageToNeon } from "@/modules/templates/upload-client";
import type { SectionStyleConfig } from "@/modules/templates/types";

interface SectionStyleEditorProps {
  styleConfig?: SectionStyleConfig;
  onChange: (next: SectionStyleConfig) => void;
}

export function SectionStyleEditor({
  styleConfig,
  onChange,
}: SectionStyleEditorProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const cfg: SectionStyleConfig = styleConfig ?? {};

  function update(patch: Partial<SectionStyleConfig>) {
    onChange({ ...cfg, ...patch });
  }

  async function handleBgUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const res = await uploadImageToNeon(file, "section_bg");
      if (res.asset) {
        update({ backgroundImageUrl: res.asset.url });
      } else {
        setUploadError(res.error ?? "Gagal mengunggah background.");
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-amber-200/80 bg-amber-50/40 p-3 text-[11px]">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-semibold text-stone-800">
          <Paintbrush className="h-3.5 w-3.5 text-amber-700" />
          Styling &amp; Background Khusus Section
        </span>
        {Object.keys(cfg).length > 0 && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="text-[10px] font-medium text-stone-500 hover:text-red-600"
          >
            Reset ke Bawaan Tema
          </button>
        )}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        <div>
          <label className="block font-medium text-stone-600">Nuansa Tema</label>
          <select
            value={cfg.themeTone ?? "inherit"}
            onChange={(e) =>
              update({
                themeTone: e.target.value as SectionStyleConfig["themeTone"],
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5"
          >
            <option value="inherit">Ikuti Preset</option>
            <option value="light">Terang (Kanvas)</option>
            <option value="dark">Gelap (Panggung)</option>
            <option value="accent">Warna Utama</option>
          </select>
        </div>

        <div>
          <label className="block font-medium text-stone-600">Jarak Padding</label>
          <select
            value={cfg.paddingSize ?? "normal"}
            onChange={(e) =>
              update({
                paddingSize: e.target.value as SectionStyleConfig["paddingSize"],
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5"
          >
            <option value="compact">Rapat</option>
            <option value="normal">Normal</option>
            <option value="spacious">Lega (Editorial)</option>
          </select>
        </div>

        <div>
          <label className="block font-medium text-stone-600">Perataan Teks</label>
          <select
            value={cfg.textAlign ?? "center"}
            onChange={(e) =>
              update({
                textAlign: e.target.value as SectionStyleConfig["textAlign"],
              })
            }
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5"
          >
            <option value="center">Rata Tengah</option>
            <option value="left">Rata Kiri</option>
          </select>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label className="block font-medium text-stone-600">
            Warna Background Kustom (Opsional)
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="color"
              value={cfg.backgroundColor || "#faf7f2"}
              onChange={(e) => update({ backgroundColor: e.target.value })}
              className="h-7 w-9 rounded border border-stone-300 bg-white p-0.5"
            />
            <input
              type="text"
              value={cfg.backgroundColor ?? ""}
              onChange={(e) => update({ backgroundColor: e.target.value })}
              placeholder="#faf7f2 (kosongkan = default)"
              className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block font-medium text-stone-600">
            CSS Gradient (Opsional)
          </label>
          <input
            type="text"
            value={cfg.backgroundGradient ?? ""}
            onChange={(e) => update({ backgroundGradient: e.target.value })}
            placeholder="linear-gradient(135deg, #1b130f, #3b281c)"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 font-mono"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block font-medium text-stone-600">
          Gambar Background Default Section (Neon)
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={cfg.backgroundImageUrl ?? ""}
            onChange={(e) => update({ backgroundImageUrl: e.target.value })}
            placeholder="/api/media/... atau /images/templates/..."
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-2 py-1.5 font-mono"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleBgUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 font-semibold text-stone-700 hover:bg-stone-50"
          >
            {uploading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <ImagePlus className="h-3 w-3" />
            )}
            Upload Neon
          </button>
          {cfg.backgroundImageUrl && (
            <button
              type="button"
              onClick={() => update({ backgroundImageUrl: "" })}
              className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
              title="Hapus gambar background"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
        {uploadError && <p className="text-red-600">{uploadError}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="flex items-center gap-2 font-medium text-stone-700">
          <span>Opasitas Overlay: {cfg.overlayOpacity ?? 75}%</span>
          <input
            type="range"
            min={0}
            max={95}
            step={5}
            value={cfg.overlayOpacity ?? 75}
            onChange={(e) =>
              update({ overlayOpacity: Number(e.target.value) })
            }
            className="w-24 accent-stone-900"
          />
        </label>

        <label className="flex items-center gap-1.5 font-medium text-stone-700">
          <input
            type="checkbox"
            checked={cfg.showOrnament ?? true}
            onChange={(e) => update({ showOrnament: e.target.checked })}
          />
          Tampilkan Divider Ornamen
        </label>
      </div>
    </div>
  );
}
