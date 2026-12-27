import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z.string().min(6, "Password minimal 6 karakter."),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(80, "Nama lengkap maksimal 80 karakter."),
    email: z
      .string()
      .trim()
      .min(1, "Email wajib diisi.")
      .email("Format email tidak valid.")
      .max(120, "Email maksimal 120 karakter."),
    phone: z
      .string()
      .trim()
      .max(20, "Nomor telepon terlalu panjang.")
      .optional()
      .or(z.literal("")),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter.")
      .max(100, "Password maksimal 100 karakter."),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  subject: z
    .string()
    .trim()
    .min(4, "Subjek minimal 4 karakter.")
    .max(120, "Subjek maksimal 120 karakter."),
  message: z
    .string()
    .trim()
    .min(15, "Pesan minimal 15 karakter.")
    .max(2000, "Pesan maksimal 2.000 karakter."),
});

export const createInvitationSchema = z.object({
  templateSlug: z.string().trim().min(1, "Template wajib dipilih."),
  title: z
    .string()
    .trim()
    .min(2, "Judul acara minimal 2 karakter.")
    .max(120, "Judul acara maksimal 120 karakter.")
    .optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)."
    )
    .min(3, "Slug minimal 3 karakter.")
    .max(80, "Slug maksimal 80 karakter.")
    .optional(),
  data: z.record(z.string(), z.unknown()).optional(),
  extraData: z.record(z.string(), z.unknown()).optional(),
  sectionStates: z
    .array(
      z.object({
        sectionKey: z.string().min(1),
        isVisible: z.boolean(),
        sortOrder: z.number().int().nonnegative(),
        styleConfig: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .optional(),
  themeConfig: z.record(z.string(), z.unknown()).optional(),
  seoTitle: z.string().trim().max(100).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(200).optional().or(z.literal("")),
  seoImageUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export const updateInvitationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Judul acara minimal 2 karakter.")
    .max(120, "Judul acara maksimal 120 karakter.")
    .optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)."
    )
    .min(3, "Slug minimal 3 karakter.")
    .max(80, "Slug maksimal 80 karakter.")
    .optional(),
  eventDate: z.string().datetime().nullable().optional(),
  templateSlug: z.string().trim().min(1).optional(),
  data: z.record(z.string(), z.unknown()).optional(),
  extraData: z.record(z.string(), z.unknown()).optional(),
  sectionStates: z
    .array(
      z.object({
        sectionKey: z.string().min(1),
        isVisible: z.boolean(),
        sortOrder: z.number().int().nonnegative(),
        styleConfig: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .optional(),
  themeConfig: z.record(z.string(), z.unknown()).optional(),
  seoTitle: z.string().trim().max(100).nullable().optional(),
  seoDescription: z.string().trim().max(200).nullable().optional(),
  seoImageUrl: z.string().trim().max(500).nullable().optional(),
  expectedUpdatedAt: z.string().optional(),
});

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(80, "Nama lengkap maksimal 80 karakter."),
    phone: z
      .string()
      .trim()
      .max(20, "Nomor telepon terlalu panjang.")
      .optional()
      .or(z.literal("")),
    currentPassword: z.string().optional().or(z.literal("")),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(100, "Password baru maksimal 100 karakter.")
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    {
      message: "Masukkan password saat ini untuk mengganti password baru.",
      path: ["currentPassword"],
    }
  );

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
export type UpdateInvitationInput = z.infer<typeof updateInvitationSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
