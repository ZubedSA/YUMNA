export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-stone-100">
      <div className="h-24 bg-[#14100d]" />
      <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6">
        <div className="h-8 w-64 rounded-xl bg-stone-300/70" />
        <div className="mt-2 h-4 w-96 max-w-full rounded bg-stone-200" />

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>

        <div className="mt-6 h-80 rounded-2xl border border-stone-200 bg-white" />
      </div>
    </div>
  );
}
