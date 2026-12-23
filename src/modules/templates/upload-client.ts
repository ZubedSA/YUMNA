export interface UploadedMediaAsset {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export async function uploadImageToNeon(
  file: File,
  purpose: string
): Promise<{ asset?: UploadedMediaAsset; error?: string; requiresAuth?: boolean }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("purpose", purpose);

  const response = await fetch("/api/media", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    asset?: UploadedMediaAsset;
    error?: string;
  };

  if (response.status === 401) {
    return {
      requiresAuth: true,
      error:
        "Silakan masuk terlebih dahulu agar foto dapat diunggah dan disimpan ke database Neon.",
    };
  }

  if (!response.ok || !payload.asset) {
    return {
      error: payload.error ?? "Gagal mengunggah foto. Coba lagi.",
    };
  }

  return { asset: payload.asset };
}
