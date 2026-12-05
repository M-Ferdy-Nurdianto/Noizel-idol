/**
 * PageSkeleton
 * Public route fallback built from the same sharp architectural bands as the
 * finalized redesign: 1px hairlines, zero radius, fixed contrast blocks.
 */
const Bar = ({ className = '' }) => (
  <div aria-hidden="true" className={`pub-skel ${className}`} />
)

const PageSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-screen bg-[var(--pub-bg)] text-[var(--pub-fg)] relative overflow-x-hidden"
    >
      <span className="sr-only">Loading…</span>

      {/* Header — segmented architectural bar */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[var(--pub-bg)] border-b border-[var(--pub-border)]">
        <div className="h-full flex items-stretch md:divide-x md:divide-[var(--pub-border)]">
          <div className="px-4 sm:px-6 flex items-center gap-3 shrink-0">
            <Bar className="w-7 h-7 sm:w-8 sm:h-8" />
            <Bar className="w-20 h-5" />
          </div>
          <div className="hidden lg:flex flex-col justify-center gap-1.5 px-6 shrink-0">
            <Bar className="w-24 h-2.5" />
            <Bar className="w-36 h-3" />
          </div>
          <div className="hidden md:flex flex-1 items-stretch">
            {[0, 1, 2].map((cell) => (
              <div key={cell} className="flex-1 flex flex-col items-center justify-center gap-1.5 px-2">
                <Bar className="w-5 h-2" />
                <Bar className="w-12 h-3" />
              </div>
            ))}
          </div>
          <div className="flex-1 md:hidden" />
          <div className="flex items-center justify-center px-4 md:w-24 shrink-0">
            <Bar className="w-12 h-4" />
          </div>
          <div className="flex items-center justify-center w-14 md:w-16 shrink-0">
            <Bar className="w-4 h-4" />
          </div>
        </div>
      </header>

      <main>
        {/* Hero — desktop columns + attached metric strip */}
        <section className="relative hidden md:flex h-[76vh] min-h-[540px] max-h-[780px] mt-16 w-full overflow-hidden bg-[#09090B] border-b border-white/10">
          {[0, 1, 2, 3].map((col) => (
            <div key={col} className="flex-1 border-r border-white/10 last:border-r-0">
              <div className="pub-skel-dark w-full h-full" />
            </div>
          ))}
          <div className="absolute bottom-0 inset-x-0 grid grid-cols-4 border-t border-white/10 bg-[#09090B]">
            {[0, 1, 2, 3].map((cell) => (
              <div key={cell} className="border-r border-white/10 last:border-r-0 px-5 py-5">
                <Bar className="pub-skel-dark w-16 h-8 mb-3" />
                <Bar className="pub-skel-dark w-24 h-2.5" />
              </div>
            ))}
          </div>
        </section>

        {/* Hero — mobile vertical accordion */}
        <section className="md:hidden pt-16 bg-[var(--pub-bg)]">
          <div className="px-5 py-4 border-b border-[var(--pub-border)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bar className="w-10 h-10" />
              <div className="space-y-2">
                <Bar className="w-16 h-2" />
                <Bar className="w-28 h-5" />
              </div>
            </div>
            <Bar className="w-16 h-8" />
          </div>
          <div className="flex h-[390px] sm:h-[440px] w-full overflow-hidden border-b border-[var(--pub-border)] divide-x divide-[var(--pub-border)]">
            {[0, 1, 2, 3].map((col) => (
              <div key={col} className="flex-1">
                <div className="pub-skel-dark w-full h-full" />
              </div>
            ))}
          </div>
        </section>

        {/* About — dark primary band */}
        <section className="py-20 md:py-28 bg-[#09090B] border-b border-white/10">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <Bar className="pub-skel-dark w-28 h-3 mb-6" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-4">
                <Bar className="pub-skel-dark w-full h-12 md:h-16" />
                <Bar className="pub-skel-dark w-3/4 h-12 md:h-16" />
                <div className="space-y-3 pt-4">
                  <Bar className="pub-skel-dark w-full h-3" />
                  <Bar className="pub-skel-dark w-11/12 h-3" />
                  <Bar className="pub-skel-dark w-4/5 h-3" />
                </div>
                <Bar className="pub-skel-dark w-36 h-11 mt-4" />
              </div>
              <div className="lg:col-span-5">
                <div className="pub-skel-dark w-full aspect-[4/3]" />
              </div>
            </div>
          </div>
        </section>

        {/* Shop preview — light contrast band */}
        <section className="py-16 md:py-24 bg-[#F4F4F5] text-[#09090B] border-b border-black/15">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end border-b border-black/15 pb-6 mb-8">
              <div className="lg:col-span-7 space-y-3">
                <Bar className="pub-skel-contrast w-28 h-3" />
                <Bar className="pub-skel-contrast w-64 sm:w-80 h-10" />
              </div>
              <Bar className="pub-skel-contrast lg:col-span-5 w-full h-3" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              <div className="lg:col-span-7">
                <div className="pub-skel-contrast w-full aspect-[4/3]" />
              </div>
              <div className="lg:col-span-5 divide-y divide-black/15 border-t border-black/15">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="flex items-center gap-4 py-4">
                    <div className="pub-skel-contrast w-16 h-16 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Bar className="pub-skel-contrast w-2/3 h-4" />
                      <Bar className="pub-skel-contrast w-1/3 h-3" />
                    </div>
                    <Bar className="pub-skel-contrast w-12 h-4" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* New release — full-bleed purple band */}
        <section className="py-16 md:py-24 bg-[#9333EA] text-white">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <Bar className="pub-skel-purple w-32 h-3 mb-6" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <div className="pub-skel-purple w-full aspect-square" />
              </div>
              <div className="lg:col-span-7 space-y-4">
                <Bar className="pub-skel-purple w-3/4 h-10 md:h-14" />
                <Bar className="pub-skel-purple w-full h-3" />
                <Bar className="pub-skel-purple w-5/6 h-3" />
                <Bar className="pub-skel-purple w-40 h-11 mt-2" />
              </div>
            </div>
          </div>
          <div className="mt-12 bg-[#09090B] grid grid-cols-2 md:grid-cols-5 border-t border-white/15 divide-x divide-white/15">
            {[0, 1, 2, 3, 4].map((cell) => (
              <div key={cell} className="px-5 py-4">
                <Bar className="pub-skel-dark w-20 h-2.5 mb-3" />
                <Bar className="pub-skel-dark w-16 h-4" />
              </div>
            ))}
          </div>
        </section>

        {/* Schedule — primary band */}
        <section className="py-20 md:py-28 bg-[var(--pub-bg)] border-t border-[var(--pub-border)]">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="border-b border-[var(--pub-border)] pb-6 mb-2">
              <Bar className="w-28 h-3 mb-3" />
              <Bar className="w-56 sm:w-72 h-10 md:h-12" />
            </div>
            <div className="border-t border-[var(--pub-border)]">
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-6 px-4 sm:px-6 py-6 border-b border-[var(--pub-border)]"
                >
                  <Bar className="md:col-span-2 w-28 h-5" />
                  <div className="md:col-span-5 space-y-2">
                    <Bar className="w-2/3 h-6" />
                    <Bar className="w-1/2 h-3" />
                  </div>
                  <Bar className="md:col-span-2 w-24 h-5" />
                  <div className="md:col-span-3 flex md:justify-end">
                    <Bar className="w-32 h-10" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ — light contrast band */}
        <section className="py-16 md:py-24 bg-[#F4F4F5] text-[#09090B] border-y border-black/15">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <div className="border-b border-black/15 pb-6 mb-2">
              <Bar className="pub-skel-contrast w-24 h-3 mb-3" />
              <Bar className="pub-skel-contrast w-52 h-10" />
            </div>
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center justify-between gap-4 border-b border-black/15 py-5">
                <Bar className="pub-skel-contrast w-2/3 h-5" />
                <Bar className="pub-skel-contrast w-4 h-4 shrink-0" />
              </div>
            ))}
          </div>
        </section>

        {/* Footer — constant dark */}
        <footer className="bg-[#050507] text-white py-12 sm:py-16 px-4 border-t border-white/15">
          <div className="container mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 lg:gap-20">
            {[0, 1, 2].map((col) => (
              <div key={col} className="space-y-4">
                <Bar className="pub-skel-dark w-28 h-5" />
                <Bar className="pub-skel-dark w-full h-3" />
                <Bar className="pub-skel-dark w-4/5 h-3" />
                <Bar className="pub-skel-dark w-2/3 h-3" />
              </div>
            ))}
          </div>
        </footer>
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-50 md:hidden h-14 bg-[var(--pub-bg)] border-t border-[var(--pub-border)] grid grid-cols-3 divide-x divide-[var(--pub-border)]">
        {[0, 1, 2].map((cell) => (
          <div key={cell} className="flex flex-col items-center justify-center gap-1.5">
            <Bar className="w-4 h-4" />
            <Bar className="w-10 h-2" />
          </div>
        ))}
      </nav>
    </div>
  )
}

export default PageSkeleton
