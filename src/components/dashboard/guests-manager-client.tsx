"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Send,
  Trash2,
  UserCheck,
} from "lucide-react";

interface GuestItem {
  id: string;
  name: string;
  groupName: string | null;
  phone: string | null;
  personalSlug: string;
}

interface RsvpItem {
  id: string;
  guestName: string;
  status: string;
  guestCount: number;
  message: string | null;
  createdAt: string;
}

interface MessageItem {
  id: string;
  senderName: string;
  message: string;
  moderationStatus: string;
  createdAt: string;
}

export function GuestsManagerClient({
  invitationId,
  invitationSlug,
  invitationTitle,
  initialGuests,
  initialRsvps,
  initialMessages,
}: {
  invitationId: string;
  invitationSlug: string;
  invitationTitle: string;
  initialGuests: GuestItem[];
  initialRsvps: RsvpItem[];
  initialMessages: MessageItem[];
}) {
  const [guests, setGuests] = useState<GuestItem[]>(initialGuests);
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [name, setName] = useState("");
  const [groupName, setGroupName] = useState("");
  const [phone, setPhone] = useState("");
  const [adding, setAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hadirTotal = initialRsvps
    .filter((r) => r.status === "HADIR")
    .reduce((acc, r) => acc + Math.max(1, r.guestCount), 0);

  function buildPersonalUrl(guestName: string) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://yumna.id";
    return `${origin}/${invitationSlug}?to=${encodeURIComponent(guestName)}`;
  }

  function buildWhatsAppShareUrl(guest: GuestItem) {
    const url = buildPersonalUrl(guest.name);
    const text = `Kepada Yth. ${guest.name},\n\nKami mengundang Anda untuk hadir dalam acara ${invitationTitle}.\n\nBuka undangan digital:\n${url}\n\nTerima kasih.`;
    const digits = (guest.phone ?? "").replace(/\D/g, "");
    const normalizedPhone = digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits;
    return normalizedPhone
      ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  async function handleAddGuest(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    setAdding(true);

    try {
      const res = await fetch(`/api/invitations/${invitationId}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), groupName, phone }),
      });
      const payload = (await res.json()) as { guest?: GuestItem; error?: string };
      if (!res.ok || !payload.guest) {
        setError(payload.error ?? "Gagal menambah tamu.");
      } else {
        setGuests((prev) => [payload.guest!, ...prev]);
        setName("");
        setGroupName("");
        setPhone("");
      }
    } catch {
      setError("Koneksi gagal.");
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteGuest(guestId: string) {
    await fetch(
      `/api/invitations/${invitationId}/guests?guestId=${encodeURIComponent(guestId)}`,
      { method: "DELETE" }
    );
    setGuests((prev) => prev.filter((g) => g.id !== guestId));
  }

  async function handleToggleMessage(msg: MessageItem) {
    const nextStatus =
      msg.moderationStatus === "APPROVED" ? "HIDDEN" : "APPROVED";
    const res = await fetch(
      `/api/invitations/${invitationId}/messages/${msg.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderationStatus: nextStatus }),
      }
    );
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id ? { ...m, moderationStatus: nextStatus } : m
        )
      );
    }
  }

  return (
    <div className="space-y-8">
      {/* RSVP Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Total Konfirmasi RSVP</p>
          <p className="mt-1 font-display text-2xl font-bold text-stone-900">
            {initialRsvps.length}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs text-emerald-800">Total Tamu Hadir</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-900">
            {hadirTotal} orang
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Daftar Tamu Personal</p>
          <p className="mt-1 font-display text-2xl font-bold text-stone-900">
            {guests.length}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Ucapan Buku Tamu</p>
          <p className="mt-1 font-display text-2xl font-bold text-stone-900">
            {messages.length}
          </p>
        </div>
      </div>

      {/* Add Guest + Personal Link Generator */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="font-display text-xl font-bold text-stone-900">
          Daftar Tamu &amp; Generator Tautan Personal (?to=)
        </h2>
        <p className="mt-1 text-xs text-stone-600">
          Tambahkan tamu untuk menghasilkan link personal dan kirim langsung via
          WhatsApp.
        </p>

        <form
          onSubmit={handleAddGuest}
          className="mt-4 grid gap-3 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama tamu (mis. Bapak Subaidi)"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Grup (mis. Keluarga / Kantor)"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="No. WhatsApp (opsional)"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900"
          />
          <button
            type="submit"
            disabled={adding}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800 disabled:opacity-60"
          >
            {adding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            Tambah Tamu
          </button>
        </form>

        {error && (
          <p className="mt-2 text-xs font-medium text-red-600">{error}</p>
        )}

        <div className="mt-5 space-y-2.5">
          {guests.length === 0 ? (
            <p className="rounded-xl border border-dashed border-stone-200 p-6 text-center text-xs text-stone-500">
              Belum ada tamu pada daftar ini.
            </p>
          ) : (
            guests.map((guest) => (
              <div
                key={guest.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-stone-900">
                    {guest.name}
                    {guest.groupName && (
                      <span className="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-medium text-stone-700">
                        {guest.groupName}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-stone-500">
                    /{invitationSlug}?to={encodeURIComponent(guest.name)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(buildPersonalUrl(guest.name))
                        .catch(() => {});
                      setCopiedId(guest.id);
                      setTimeout(() => setCopiedId(null), 1800);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    {copiedId === guest.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Salin Link
                      </>
                    )}
                  </button>

                  <a
                    href={buildWhatsAppShareUrl(guest)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Send className="h-3 w-3" />
                    Kirim WA
                  </a>

                  <button
                    type="button"
                    onClick={() => handleDeleteGuest(guest.id)}
                    className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* RSVP & Message Moderation */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-amber-700" />
            <h2 className="font-display text-xl font-bold text-stone-900">
              Konfirmasi Kehadiran (RSVP)
            </h2>
          </div>

          <div className="mt-4 space-y-2.5">
            {initialRsvps.length === 0 ? (
              <p className="text-xs text-stone-500">
                Belum ada tamu yang mengisi RSVP.
              </p>
            ) : (
              initialRsvps.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-stone-900">
                      {r.guestName}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-stone-700">
                      {r.status} ({r.guestCount} org)
                    </span>
                  </div>
                  {r.message && (
                    <p className="mt-1.5 text-stone-600">{r.message}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-stone-900">
            Moderasi Buku Tamu
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Sembunyikan ucapan yang tidak pantas atau tampilkan kembali.
          </p>

          <div className="mt-4 space-y-2.5">
            {messages.length === 0 ? (
              <p className="text-xs text-stone-500">Belum ada ucapan.</p>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-stone-900">
                      {m.senderName}
                    </p>
                    <p className="mt-1 text-stone-600">{m.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleMessage(m)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
                  >
                    {m.moderationStatus === "APPROVED" ? (
                      <>
                        <Eye className="h-3 w-3 text-emerald-600" />
                        Tampil
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3 text-stone-400" />
                        Tersembunyi
                      </>
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
