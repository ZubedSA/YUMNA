import { YumnaLogo } from "@/components/brand/yumna-logo";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#faf8f5] px-4 py-20">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-[#c59b52]/25 border-t-[#c59b52]" />
        <YumnaLogo size={42} showWordmark={false} tone="light" />
      </div>
      <p className="mt-4 text-xs font-medium tracking-wider text-stone-500">
        Memuat halaman...
      </p>
    </div>
  );
}
