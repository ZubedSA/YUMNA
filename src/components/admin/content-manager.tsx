"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
}

interface TestimonialRow {
  id: string;
  authorName: string;
  authorRole: string | null;
  content: string;
  isApproved: boolean;
}

export function ContentManager({
  initialFaqs,
  initialTestimonials,
}: {
  initialFaqs: FaqRow[];
  initialTestimonials: TestimonialRow[];
}) {
  const [faqs, setFaqs] = useState<FaqRow[]>(initialFaqs);
  const [testimonials, setTestimonials] =
    useState<TestimonialRow[]>(initialTestimonials);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  async function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "faq_create", question, answer }),
    });
    const payload = (await res.json()) as { faq?: FaqRow };
    if (res.ok && payload.faq) {
      setFaqs((prev) => [...prev, payload.faq!]);
      setQuestion("");
      setAnswer("");
    }
  }

  async function handleToggleFaq(faq: FaqRow) {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "faq_toggle",
        id: faq.id,
        isActive: !faq.isActive,
      }),
    });
    if (res.ok) {
      setFaqs((prev) =>
        prev.map((f) => (f.id === faq.id ? { ...f, isActive: !f.isActive } : f))
      );
    }
  }

  async function handleToggleTestimonial(t: TestimonialRow) {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "testimonial_toggle",
        id: t.id,
        isApproved: !t.isApproved,
      }),
    });
    if (res.ok) {
      setTestimonials((prev) =>
        prev.map((item) =>
          item.id === t.id ? { ...item, isApproved: !item.isApproved } : item
        )
      );
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-stone-900">
          Manajemen FAQ
        </h2>
        <form
          onSubmit={handleAddFaq}
          className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5"
        >
          <input
            type="text"
            required
            minLength={5}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Pertanyaan baru..."
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
          />
          <textarea
            rows={3}
            required
            minLength={10}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Jawaban..."
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-stone-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah FAQ
          </button>
        </form>

        <div className="space-y-2.5">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-xs"
            >
              <div>
                <p className="font-semibold text-stone-900">{faq.question}</p>
                <p className="mt-1 text-stone-600">{faq.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleFaq(faq)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  faq.isActive
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-200 text-stone-600"
                }`}
              >
                {faq.isActive ? "Aktif" : "Nonaktif"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-stone-900">
          Moderasi Testimoni
        </h2>
        <div className="space-y-2.5">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-xs"
            >
              <div>
                <p className="font-semibold text-stone-900">
                  {t.authorName}{" "}
                  {t.authorRole && (
                    <span className="font-normal text-stone-500">
                      ({t.authorRole})
                    </span>
                  )}
                </p>
                <p className="mt-1 italic text-stone-600">
                  &ldquo;{t.content}&rdquo;
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleTestimonial(t)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  t.isApproved
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-stone-200 text-stone-600"
                }`}
              >
                {t.isApproved ? "Disetujui" : "Disembunyikan"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
