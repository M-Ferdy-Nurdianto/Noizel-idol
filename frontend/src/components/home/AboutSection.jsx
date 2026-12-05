import { Link } from 'react-router-dom'
import { FaArrowRight } from 'react-icons/fa'
import SectionBackdrop from '../ui/SectionBackdrop'

const AboutSection = ({ aboutSettings, navigate }) => {
  const badge = aboutSettings?.badge || 'ABOUT US'
  const title = aboutSettings?.title || 'WHO IS NOIZE'
  const description = aboutSettings?.description || 'NOIZE adalah entitas musik dan performa panggung modern yang menghadirkan energi frekuensi tinggi, memadukan visual panggung dinamis dengan performa audio solid untuk menghubungkan panggung dan komunitas dalam satu frekuensi.'
  const buttonText = aboutSettings?.button_text || 'READ FULL STORY'

  return (
    <section id="about" className="py-24 bg-[var(--pub-bg)] text-[var(--pub-fg)] relative z-40 overflow-x-clip border-t border-[var(--pub-border)]">
      <SectionBackdrop variant="signal-trace" />
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-0 top-1/2 -translate-y-1/2 hidden md:block pub-text-stroke-strong font-display text-[11rem] leading-none font-bold tracking-tighter"
      >
        NOIZE
      </span>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">

          {/* Left 6 cols: giant stacked editorial statement */}
          <div className="lg:col-span-6">
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[var(--pub-muted)] uppercase block mb-4">
              01 // {badge}
            </span>
            <h2 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-[-0.03em] text-[var(--pub-fg)] uppercase leading-[0.92]">
              {title}<span className="text-[#9333EA]">.</span>
            </h2>
          </div>

          {/* Right 6 cols: concise story + wipe CTA */}
          <div className="lg:col-span-6 lg:pl-10">
            <p className="text-base sm:text-lg text-[var(--pub-fg)] leading-relaxed font-normal">
              {description}
            </p>

            <div className="mt-8">
              <Link
                to="/story"
                className="group pub-wipe-btn inline-flex items-center gap-3 px-7 py-3.5 rounded-none bg-[var(--pub-fg)] text-[var(--pub-bg)] hover:bg-[#9333EA] hover:text-white font-display text-xs font-bold uppercase tracking-[0.16em] transition-colors"
              >
                <span>{buttonText}</span>
                <FaArrowRight className="text-xs pub-arrow-kinetic" />
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default AboutSection
