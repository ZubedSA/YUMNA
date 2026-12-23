import type { FieldType } from "@prisma/client";
import type { FieldValue } from "./types";

export interface FieldTypeMetadata {
  type: FieldType;
  label: string;
  description: string;
  inputKind:
    | "text"
    | "textarea"
    | "number"
    | "date"
    | "time"
    | "datetime"
    | "color"
    | "select"
    | "multi_select"
    | "boolean"
    | "media_url"
    | "repeater";
  emptyValue: FieldValue;
}

export const FIELD_REGISTRY: Record<FieldType, FieldTypeMetadata> = {
  TEXT: {
    type: "TEXT",
    label: "Teks Singkat",
    description: "Input teks satu baris untuk nama, judul, atau label singkat.",
    inputKind: "text",
    emptyValue: "",
  },
  TEXTAREA: {
    type: "TEXTAREA",
    label: "Paragraf",
    description: "Input teks multi-baris untuk deskripsi, doa, atau alamat.",
    inputKind: "textarea",
    emptyValue: "",
  },
  NUMBER: {
    type: "NUMBER",
    label: "Angka",
    description: "Input numerik untuk usia, kapasitas tamu, atau nomor.",
    inputKind: "number",
    emptyValue: "",
  },
  DATE: {
    type: "DATE",
    label: "Tanggal",
    description: "Pemilih tanggal acara.",
    inputKind: "date",
    emptyValue: "",
  },
  TIME: {
    type: "TIME",
    label: "Waktu",
    description: "Pemilih jam mulai atau selesai acara.",
    inputKind: "time",
    emptyValue: "",
  },
  DATETIME: {
    type: "DATETIME",
    label: "Tanggal & Waktu",
    description: "Pemilih tanggal dan waktu lengkap (untuk countdown).",
    inputKind: "datetime",
    emptyValue: "",
  },
  URL: {
    type: "URL",
    label: "Tautan URL",
    description: "URL Google Maps, website, atau tautan eksternal.",
    inputKind: "text",
    emptyValue: "",
  },
  EMAIL: {
    type: "EMAIL",
    label: "Email",
    description: "Alamat email kontak panitia atau penyelenggara.",
    inputKind: "text",
    emptyValue: "",
  },
  PHONE: {
    type: "PHONE",
    label: "Telepon / WhatsApp",
    description: "Nomor kontak yang dapat dihubungi tamu.",
    inputKind: "text",
    emptyValue: "",
  },
  IMAGE: {
    type: "IMAGE",
    label: "Gambar",
    description: "Referensi gambar atau URL foto dari media manager.",
    inputKind: "media_url",
    emptyValue: "",
  },
  VIDEO: {
    type: "VIDEO",
    label: "Video",
    description: "URL video momen atau tautan embed.",
    inputKind: "media_url",
    emptyValue: "",
  },
  FILE: {
    type: "FILE",
    label: "Berkas / Audio",
    description: "URL file pendukung atau musik latar.",
    inputKind: "media_url",
    emptyValue: "",
  },
  COLOR: {
    type: "COLOR",
    label: "Warna",
    description: "Pemilih warna hex (#RRGGBB).",
    inputKind: "color",
    emptyValue: "#b45309",
  },
  SELECT: {
    type: "SELECT",
    label: "Pilihan Tunggal",
    description: "Dropdown pilihan satu nilai dari daftar opsi.",
    inputKind: "select",
    emptyValue: "",
  },
  MULTI_SELECT: {
    type: "MULTI_SELECT",
    label: "Pilihan Ganda",
    description: "Pilihan beberapa opsi sekaligus.",
    inputKind: "multi_select",
    emptyValue: [],
  },
  BOOLEAN: {
    type: "BOOLEAN",
    label: "Aktif / Nonaktif",
    description: "Saklar Ya/Tidak untuk opsi tampilan tertentu.",
    inputKind: "boolean",
    emptyValue: false,
  },
  REPEATER: {
    type: "REPEATER",
    label: "Daftar Berulang",
    description: "Daftar item dinamis seperti jadwal acara, galeri, atau rekening.",
    inputKind: "repeater",
    emptyValue: [],
  },
  RICH_TEXT: {
    type: "RICH_TEXT",
    label: "Teks Terformat Terbatas",
    description: "Teks sambutan atau pesan penutup dengan jeda baris.",
    inputKind: "textarea",
    emptyValue: "",
  },
};

export function getFieldMeta(type: FieldType): FieldTypeMetadata {
  return FIELD_REGISTRY[type] ?? FIELD_REGISTRY.TEXT;
}

export function getAllFieldTypes(): FieldTypeMetadata[] {
  return Object.values(FIELD_REGISTRY);
}
