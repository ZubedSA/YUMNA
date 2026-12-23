export interface UploadedMediaAsset {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

const DIRECT_UPLOAD_MAX_BYTES = 900 * 1024; // 900 KB
const TARGET_COMPRESSED_MAX_BYTES = 2.4 * 1024 * 1024; // 2.4 MB (safely below Vercel 4.5 MB edge & 4 MB DB limits)
const SERVER_MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB
const MAX_IMAGE_DIMENSION = 1920;

const SUPPORTED_DIRECT_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function inferImageMimeFromName(fileName: string): string | null {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "jpg" || ext === "jpeg" || ext === "jfif") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  if (ext === "bmp") return "image/bmp";
  if (ext === "heic" || ext === "heif") return "image/heic";
  if (ext === "avif") return "image/avif";
  return null;
}

function normalizeClientMime(file: File): string {
  const raw = (file.type || "").toLowerCase().trim();
  if (raw === "image/jpg" || raw === "image/pjpeg") return "image/jpeg";
  if (raw === "image/x-png") return "image/png";
  if (raw && raw !== "application/octet-stream") return raw;
  return inferImageMimeFromName(file.name) ?? "";
}

function replaceExtension(fileName: string, nextExt: string): string {
  const base = fileName.replace(/\.[^.]+$/, "").trim() || "foto";
  return `${base}.${nextExt}`;
}

async function decodeImageSource(
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; close: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        close: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("IMAGE_DECODE_FAILED"));
      el.src = objectUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      close: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses & resizes large or non-standard image files on the client before
 * sending to /api/media so smartphone photos (5-15 MB) upload reliably without
 * hitting Vercel's 4.5 MB body limit or Neon's 4 MB cap.
 */
async function prepareImageFileForUpload(
  file: File
): Promise<{ file?: File; error?: string }> {
  const normalizedMime = normalizeClientMime(file);
  const isImage =
    normalizedMime.startsWith("image/") || Boolean(inferImageMimeFromName(file.name));

  if (!isImage) {
    return { file };
  }

  // Keep animated GIFs untouched if within limit
  if (normalizedMime === "image/gif" && file.size <= SERVER_MAX_FILE_BYTES) {
    return { file };
  }

  // Small, already-supported images can be uploaded immediately
  if (
    SUPPORTED_DIRECT_MIMES.has(normalizedMime) &&
    file.size > 0 &&
    file.size <= DIRECT_UPLOAD_MAX_BYTES
  ) {
    if (file.type === normalizedMime) {
      return { file };
    }
    return {
      file: new File([file], file.name || "foto.jpg", { type: normalizedMime }),
    };
  }

  // Browser-side resize & compression (guarded for non-DOM/SSR environments)
  if (typeof document === "undefined") {
    return { file };
  }

  let source: Awaited<ReturnType<typeof decodeImageSource>>;
  try {
    source = await decodeImageSource(file);
  } catch {
    if (normalizedMime === "image/heic" || normalizedMime === "image/heif") {
      return {
        error:
          "Format foto HEIC/HEIF belum didukung browser ini. Silakan ubah ke JPG, PNG, atau WebP terlebih dahulu.",
      };
    }
    if (SUPPORTED_DIRECT_MIMES.has(normalizedMime) && file.size <= SERVER_MAX_FILE_BYTES) {
      return {
        file: new File([file], file.name || "foto.jpg", { type: normalizedMime }),
      };
    }
    return {
      error:
        "File gambar tidak dapat dibaca atau rusak. Gunakan file JPG, PNG, atau WebP yang valid.",
    };
  }

  try {
    const { width, height } = source;
    if (!width || !height) {
      return { error: "Dimensi gambar tidak valid." };
    }

    const preserveAlpha = normalizedMime === "image/png" || normalizedMime === "image/webp";
    const preferredOutputMime = preserveAlpha ? "image/webp" : "image/jpeg";
    const preferredExt = preferredOutputMime === "image/webp" ? "webp" : "jpg";

    const maxScale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(width, height));
    const attempts: Array<{ scale: number; quality: number; mime: string; ext: string }> = [
      { scale: maxScale, quality: 0.85, mime: preferredOutputMime, ext: preferredExt },
      { scale: maxScale, quality: 0.72, mime: "image/jpeg", ext: "jpg" },
      { scale: maxScale * 0.8, quality: 0.62, mime: "image/jpeg", ext: "jpg" },
      { scale: maxScale * 0.6, quality: 0.5, mime: "image/jpeg", ext: "jpg" },
    ];

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { file };
    }

    let bestBlob: Blob | null = null;
    let bestExt = preferredExt;

    for (const attempt of attempts) {
      const targetW = Math.max(1, Math.round(width * attempt.scale));
      const targetH = Math.max(1, Math.round(height * attempt.scale));
      canvas.width = targetW;
      canvas.height = targetH;

      ctx.clearRect(0, 0, targetW, targetH);
      if (attempt.mime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetW, targetH);
      }
      source.draw(ctx, targetW, targetH);

      const blob = await canvasToBlob(canvas, attempt.mime, attempt.quality);
      if (!blob) continue;

      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
        bestExt = attempt.ext;
      }

      if (blob.size <= TARGET_COMPRESSED_MAX_BYTES) {
        const compressed = new File(
          [blob],
          replaceExtension(file.name, attempt.ext),
          { type: blob.type || attempt.mime }
        );
        return { file: compressed };
      }
    }

    if (bestBlob && bestBlob.size <= SERVER_MAX_FILE_BYTES) {
      return {
        file: new File([bestBlob], replaceExtension(file.name, bestExt), {
          type: bestBlob.type || "image/jpeg",
        }),
      };
    }

    return {
      error:
        "Ukuran foto masih terlalu besar (> 4 MB) setelah dikompres. Pilih foto beresolusi lebih kecil.",
    };
  } finally {
    source.close();
  }
}

export async function uploadImageToNeon(
  file: File,
  purpose: string
): Promise<{ asset?: UploadedMediaAsset; error?: string; requiresAuth?: boolean }> {
  if (!file || file.size <= 0) {
    return { error: "File kosong atau tidak valid." };
  }

  const prepared = await prepareImageFileForUpload(file);
  if (prepared.error || !prepared.file) {
    return { error: prepared.error ?? "Gagal memproses foto sebelum unggah." };
  }

  const formData = new FormData();
  formData.append("file", prepared.file);
  formData.append("purpose", purpose);

  let response: Response;
  try {
    response = await fetch("/api/media", {
      method: "POST",
      body: formData,
    });
  } catch {
    return {
      error:
        "Koneksi terputus saat mengunggah foto. Periksa jaringan internet Anda lalu coba lagi.",
    };
  }

  if (response.status === 401) {
    return {
      requiresAuth: true,
      error:
        "Sesi login Anda berakhir atau belum masuk. Silakan masuk terlebih dahulu untuk mengunggah foto.",
    };
  }

  if (response.status === 413) {
    return {
      error:
        "Ukuran foto terlalu besar untuk batas server. Silakan pilih foto berukuran lebih kecil (< 3 MB).",
    };
  }

  let payload: { asset?: UploadedMediaAsset; error?: string } = {};
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    payload = (await response.json().catch(() => ({}))) as {
      asset?: UploadedMediaAsset;
      error?: string;
    };
  }

  if (!response.ok || !payload.asset) {
    return {
      error:
        payload.error ??
        `Gagal mengunggah foto (kode ${response.status}). Silakan coba lagi.`,
    };
  }

  return { asset: payload.asset };
}
