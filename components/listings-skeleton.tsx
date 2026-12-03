/**
 * Route-level skeleton for the listings page.
 *
 * It mirrors the real page's shape (dark heading band, one filter panel, a
 * grid of cards) so the switch to live results does not move the page around.
 * The shimmer lives in globals.css and collapses under reduced motion.
 */

export function ListingsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading listings">
      <section className="relative overflow-hidden bg-ink-950 py-10 lg:py-12">
        <div className="bg-grid-dark absolute inset-0 opacity-25" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="skeleton h-3 w-36 rounded-full opacity-30" />
          <div className="skeleton mt-4 h-8 w-56 rounded-lg opacity-25" />
          <div className="skeleton mt-3 h-3.5 w-24 rounded-full opacity-20" />
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-6">
            <div className="flex gap-2">
              <div className="skeleton h-9 w-20 rounded-full" />
              <div className="skeleton h-9 w-20 rounded-full" />
              <div className="skeleton h-9 w-24 rounded-full" />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index}>
                  <div className="skeleton mb-2 h-2.5 w-14 rounded-full" />
                  <div className="skeleton h-10 rounded-xl" />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <div className="skeleton h-4 w-24 rounded-full" />
            <div className="skeleton h-8 w-28 rounded-full" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/70"
              >
                <div className="skeleton aspect-[4/3]" />
                <div className="space-y-2 p-3">
                  <div className="skeleton h-2.5 w-20 rounded-full" />
                  <div className="skeleton h-3.5 w-full rounded-full" />
                  <div className="skeleton h-3.5 w-2/3 rounded-full" />
                  <div className="skeleton mt-3 h-7 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
