export default function TemplatesLoading() {
  return (
    <main className="mx-auto max-w-6xl animate-pulse px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl space-y-3">
        <div className="h-3 w-28 rounded-full bg-stone-200" />
        <div className="h-9 w-80 max-w-full rounded-xl bg-stone-200" />
        <div className="h-4 w-full max-w-lg rounded-lg bg-stone-200/80" />
      </div>

      <div className="mt-8 space-y-3 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="flex gap-2.5">
          <div className="h-10 flex-1 rounded-xl bg-stone-100" />
          <div className="h-10 w-32 rounded-xl bg-stone-100" />
        </div>
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-7 w-24 shrink-0 rounded-full bg-stone-100" />
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-3xl border border-stone-200 bg-white"
          >
            <div className="aspect-[4/5] bg-stone-200" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-24 rounded bg-stone-200" />
              <div className="h-5 w-48 rounded bg-stone-200" />
              <div className="h-3 w-full rounded bg-stone-100" />
              <div className="flex gap-2 pt-2">
                <div className="h-9 flex-1 rounded-xl bg-stone-100" />
                <div className="h-9 flex-1 rounded-xl bg-stone-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
