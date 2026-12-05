const DEFAULT_ITEMS = [
  'NOIZE OFFICIAL',
  'LIVE PERFORMANCE',
  'CHEKI & MERCH',
  'HIGH FREQUENCY STAGE',
]

const VARIANTS = {
  dark: 'bg-[var(--pub-bg)] text-[var(--pub-fg)] border-[var(--pub-border)]',
  light: 'bg-[#F4F4F5] text-[#09090B] border-black/15',
  purple: 'bg-[#9333EA] text-white border-black/20',
  outline: 'bg-transparent text-[var(--pub-fg)] border-[var(--pub-border)]',
}

const STROKE = {
  dark: 'pub-text-stroke',
  light: 'pub-text-stroke-dark',
  purple: 'pub-text-stroke-light',
  outline: 'pub-text-stroke',
}

const SIZES = {
  sm: 'py-2 text-sm sm:text-base',
  lg: 'py-4 sm:py-6 text-3xl sm:text-5xl md:text-6xl',
}

const KineticMarquee = ({
  items = DEFAULT_ITEMS,
  variant = 'dark',
  reverse = false,
  size = 'sm',
}) => {
  const list = (items && items.length ? items : DEFAULT_ITEMS).map(item => String(item).toUpperCase())

  return (
    <div
      className={`pub-marquee relative w-full overflow-hidden border-y pointer-events-none select-none ${VARIANTS[variant] || VARIANTS.dark} ${SIZES[size] || SIZES.sm}`}
      aria-hidden="true"
    >
      <div className={`pub-marquee-track ${reverse ? 'pub-marquee-reverse' : ''}`}>
        {[0, 1].map(copy => (
          <div key={copy} className="flex shrink-0 items-center">
            {list.map((item, idx) => (
              <span key={`${copy}-${idx}`} className="flex shrink-0 items-center">
                <span className={`font-display font-bold uppercase tracking-[-0.02em] whitespace-nowrap ${idx % 2 === 0 ? '' : STROKE[variant] || STROKE.dark}`}>
                  {item}
                </span>
                <span className="mx-4 sm:mx-6 text-[0.5em] opacity-50">◆</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default KineticMarquee
