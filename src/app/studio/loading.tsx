export default function StudioLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f5]">
      <div className="h-14 border-b border-stone-200 bg-white px-4">
        <div className="mx-auto flex h-full max-w-7xl animate-pulse items-center justify-between">
          <div className="h-7 w-40 rounded-lg bg-stone-200" />
          <div className="flex gap-2">
            <div className="h-8 w-24 rounded-lg bg-stone-100" />
            <div className="h-8 w-28 rounded-lg bg-stone-200" />
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 animate-pulse gap-6 px-4 py-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-6">
          <div className="flex gap-2">
            <div className="h-9 flex-1 rounded-xl bg-stone-200" />
            <div className="h-9 flex-1 rounded-xl bg-stone-100" />
            <div className="h-9 flex-1 rounded-xl bg-stone-100" />
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2 rounded-xl border border-stone-100 p-4">
              <div className="h-4 w-36 rounded bg-stone-200" />
              <div className="h-9 w-full rounded-lg bg-stone-100" />
            </div>
          ))}
        </div>

        <div className="hidden items-start justify-center lg:col-span-6 lg:flex">
          <div className="aspect-[9/17] w-full max-w-[360px] rounded-[40px] border-[8px] border-stone-200 bg-stone-300/60" />
        </div>
      </div>
    </div>
  );
}
