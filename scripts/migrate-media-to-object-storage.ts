import { PrismaClient } from "@prisma/client";
import {
  buildObjectStorageKey,
  getObjectStorageConfig,
  putObjectToStorage,
} from "../src/lib/storage";

const prisma = new PrismaClient();

async function main() {
  const config = getObjectStorageConfig();
  if (!config) {
    console.error(
      "Neon Object Storage belum dikonfigurasi.\n" +
        "Isi variabel berikut di file .env terlebih dahulu:\n" +
        "  AWS_ENDPOINT_URL_S3\n" +
        "  AWS_REGION\n" +
        "  AWS_ACCESS_KEY_ID\n" +
        "  AWS_SECRET_ACCESS_KEY\n" +
        "  NEON_STORAGE_BUCKET"
    );
    process.exit(1);
  }

  console.log(
    `Migrating legacy MediaAsset.data rows to Neon Object Storage bucket "${config.bucket}"...`
  );

  const legacyRows = await prisma.mediaAsset.findMany({
    where: {
      deletedAt: null,
      data: { not: null },
    },
    select: {
      id: true,
      userId: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      storageKey: true,
      data: true,
    },
    orderBy: { createdAt: "asc" },
  });

  if (legacyRows.length === 0) {
    console.log("Tidak ada foto lama di kolom MediaAsset.data untuk dimigrasi.");
    return;
  }

  let migrated = 0;
  let failed = 0;

  for (const row of legacyRows) {
    if (!row.data) continue;
    const objectKey = buildObjectStorageKey(
      row.userId ?? "shared",
      row.id,
      row.fileName
    );
    try {
      await putObjectToStorage({
        key: objectKey,
        body: Buffer.from(row.data),
        contentType: row.mimeType,
      });

      await prisma.mediaAsset.update({
        where: { id: row.id },
        data: {
          storageKey: objectKey,
          data: null,
        },
      });

      migrated += 1;
      console.log(
        `[OK] ${row.id} (${row.fileName}, ${(row.sizeBytes / 1024).toFixed(1)} KB) -> ${objectKey}`
      );
    } catch (error) {
      failed += 1;
      console.error(`[FAIL] ${row.id} (${row.fileName}):`, error);
    }
  }

  console.log(`Selesai. Berhasil: ${migrated}, Gagal: ${failed}.`);
  if (failed > 0) {
    process.exit(1);
  }
}

main()
  .catch((error) => {
    console.error("Migration error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
