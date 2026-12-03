export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8" aria-busy="true">
      <div className="skeleton h-3 w-28 rounded-full" />
      <div className="skeleton mt-4 h-9 w-2/3 max-w-md rounded-lg" />
      <div className="skeleton mt-3 h-4 w-full max-w-xl rounded-full" />
      <div className="skeleton mt-2 h-4 w-3/4 max-w-lg rounded-full" />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/70"
          >
            <div className="skeleton aspect-[16/10]" />
            <div className="space-y-2 p-4">
              <div className="skeleton h-3 w-24 rounded-full" />
              <div className="skeleton h-4 w-full rounded-full" />
              <div className="skeleton h-4 w-2/3 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
