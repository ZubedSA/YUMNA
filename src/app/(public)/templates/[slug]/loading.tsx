export default function TemplateDetailLoading() {
  return (
    <main className="mx-auto max-w-6xl animate-pulse px-4 py-12 sm:px-6 sm:py-16">
      <div className="h-4 w-44 rounded bg-stone-200" />

      <div className="mt-8 grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="mx-auto aspect-[9/17] max-w-[360px] rounded-[42px] border-[8px] border-stone-200 bg-stone-300/70" />
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div className="flex gap-2">
            <div className="h-6 w-24 rounded-full bg-stone-200" />
            <div className="h-6 w-32 rounded-full bg-stone-200" />
          </div>
          <div className="h-12 w-3/4 rounded-xl bg-stone-200" />
          <div className="h-4 w-full rounded bg-stone-200/80" />
          <div className="h-4 w-5/6 rounded bg-stone-200/80" />
          <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6">
            <div className="h-10 w-40 rounded-lg bg-stone-200" />
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="h-12 flex-1 rounded-xl bg-stone-100" />
              <div className="h-12 flex-1 rounded-xl bg-stone-200" />
            </div>
            <div className="h-12 w-full rounded-xl bg-stone-100" />
          </div>
        </div>
      </div>
    </main>
  );
}
