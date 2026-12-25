export default function GlobalLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#faf8f5] px-4 py-20">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-[#c59b52]/25 border-t-[#c59b52]" />
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#14100d] font-display text-sm font-bold text-[#e6c88b]">
          Y
        </span>
      </div>
      <p className="mt-4 text-xs font-medium tracking-wider text-stone-500">
        Memuat halaman...
      </p>
    </div>
  );
}
