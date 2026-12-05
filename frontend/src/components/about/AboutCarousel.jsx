import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'

const DEFAULT_SLIDES = [
  {
    id: 'slide-1',
    image: '/noize-logo.png',
    title: 'NOIZE Official Stage',
    subtitle: 'Stage Performance & Music Project'
  },
  {
    id: 'slide-2',
    image: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269425434_image_processing20260824_4008041_bjfgi1_png.webp',
    title: 'Yuna • 5th Generation',
    subtitle: 'Dancing In The Moonlight'
  },
  {
    id: 'slide-3',
    image: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269529780_image_processing20260824_4009109_122is0d_png.webp',
    title: 'Shin • 3rd Generation',
    subtitle: 'Singing, Dancing & Stage Energy'
  },
  {
    id: 'slide-4',
    image: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269664212_image_processing20260824_4000925_1cs3o3m_png.webp',
    title: 'Iu • 1st Generation',
    subtitle: 'Visual Center of NOIZE'
  },
  {
    id: 'slide-5',
    image: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269698071_image_processing20260824_4011149_1iezoq8_png.webp',
    title: 'Chivy • 4th Generation',
    subtitle: 'Lead Vocal & Stage Presence'
  }
]

// Accept DB arrays, JSON strings, or { slides: [...] } wrappers.
export const normalizeSlides = (raw) => {
  let parsed = raw
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed)
    } catch (_) {
      parsed = []
    }
  }
  if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.slides)) {
    parsed = parsed.slides
  }
  if (!Array.isArray(parsed)) return []
  return parsed
    .map((s, idx) => {
      const slide = s || {}
      return {
        id: slide.id ?? idx,
        title: slide.title || slide.judul || 'NOIZE',
        subtitle: slide.subtitle || slide.caption || slide.subjudul || '',
        image: slide.image || slide.image_url || slide.url || slide.photo || '',
      }
    })
    .filter((s) => Boolean(s.image))
}

// Bersihkan glitch encoding karakter jika ada
const cleanText = (str) => {
  if (!str) return ''
  return str
    .replace(/\u0413\u201a\u0432\u201a\u00ac\u045e|\u0413\u0443\u0432\u201a\u00ac\u045e|\u0413\u0443\u0413\u0443\u0432\u0402\u045a\u0412\u045e/g, '•')
    .replace(/\u0412/g, '')
    .trim()
}

const AboutCarousel = ({ slides = [], title = 'ABOUT NOIZE', subtitle = '', eyebrow = '01 // OFFICIAL PROFILE' }) => {
  const alreadyNormalized = Array.isArray(slides) && slides.every(slide => slide && typeof slide.image === 'string' && slide.image)
  const normalizedSlides = alreadyNormalized ? slides : normalizeSlides(slides)
  const activeSlides = normalizedSlides.length > 0 ? normalizedSlides : DEFAULT_SLIDES
  const n = activeSlides.length

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartXRef = useRef(null)

  // Admin slides can load, change, or shrink after mount; never keep an out-of-bounds index.
  useEffect(() => {
    setCurrentIndex(0)
  }, [n])

  // Auto-advance
  useEffect(() => {
    if (isPaused || n < 2) return
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % n)
    }, 5000)
    return () => clearInterval(timer)
  }, [isPaused, n])

  const go = (dir) => setCurrentIndex(prev => (prev + dir + n) % n)

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX
    setIsPaused(true)
  }

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current !== null) {
      const deltaX = touchStartXRef.current - e.changedTouches[0].clientX
      if (deltaX > 40) go(1)
      else if (deltaX < -40) go(-1)
      touchStartXRef.current = null
    }
    setIsPaused(false)
  }

  const safeIndex = Math.min(currentIndex, Math.max(0, n - 1))
  const current = activeSlides[safeIndex] || activeSlides[0]
  const titleText = cleanText(title).replace(/\.$/, '') || 'ABOUT NOIZE'
  const slideTitle = cleanText(current?.title) || titleText
  const slideCaption = cleanText(current?.subtitle)
  const subtitleText = cleanText(subtitle)

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 border-b border-[var(--pub-border)] text-[var(--pub-fg)] relative z-10"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* LEFT: editorial text panel */}
      <div className="lg:col-span-5 p-8 lg:p-14 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-[var(--pub-border)]">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[var(--pub-muted)] uppercase block mb-4">
            {eyebrow}
          </span>
          <h1 className="font-display text-5xl xl:text-7xl font-bold tracking-[-0.04em] uppercase leading-[0.92] text-[var(--pub-fg)]">
            {titleText}
            <span className="text-[#9333EA]">.</span>
          </h1>
          {subtitleText && (
            <p className="mt-4 font-mono text-[11px] sm:text-xs font-bold text-[var(--pub-muted)] tracking-[0.16em] uppercase leading-relaxed">
              {subtitleText}
            </p>
          )}
        </div>

        {/* Bottom: active slide caption + controls + progress */}
        <div>
          <span className="font-mono text-[11px] font-bold text-[#9333EA] block mb-2">
            {String(safeIndex + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em] text-[var(--pub-fg)] leading-tight line-clamp-2">
            {slideTitle}
          </h3>
          {slideCaption && (
            <p className="mt-2 text-sm text-[var(--pub-muted)] line-clamp-2">
              {slideCaption}
            </p>
          )}

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="w-11 h-11 rounded-none border border-[var(--pub-border)] text-[var(--pub-fg)] hover:bg-[#9333EA] hover:border-[#9333EA] hover:text-white flex items-center justify-center transition-colors"
            >
              <FaArrowLeft size={12} />
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Next slide"
              className="w-11 h-11 rounded-none border border-[var(--pub-border)] text-[var(--pub-fg)] hover:bg-[#9333EA] hover:border-[#9333EA] hover:text-white flex items-center justify-center transition-colors"
            >
              <FaArrowRight size={12} />
            </button>
            <div className="flex-1 flex items-center gap-1.5 ml-2">
              {activeSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-none transition-all duration-500 ${
                    safeIndex === idx
                      ? 'flex-[3] bg-[#9333EA]'
                      : 'flex-1 bg-[var(--pub-border)] hover:bg-[var(--pub-muted)]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: full-bleed sharp image */}
      <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[520px] overflow-hidden bg-[#09090B]">
        <AnimatePresence mode="wait">
          <motion.img
            key={current?.id ?? safeIndex}
            src={current?.image ? getAssetPath(current.image) : getAssetPath('/noize-logo.png')}
            alt={slideTitle}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full object-cover object-top rounded-none"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = getAssetPath('/noize-logo.png')
              e.currentTarget.className = 'absolute inset-0 w-full h-full object-contain p-16 opacity-60 bg-[#09090B]'
            }}
          />
        </AnimatePresence>
      </div>
    </div>
  )
}

export default AboutCarousel
