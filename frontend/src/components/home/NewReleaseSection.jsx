import { useState, useEffect } from 'react'
import { FaSpotify } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'
import { fetchSpotifyDetails, parseSpotifyInfo } from '../../lib/mediaDetector'

// Pilih variasi background section: 'A' | 'B' | 'C'
const RELEASE_BG = 'A'

const DEFAULT_RELEASE = {
  is_active: true,
  title: 'NOIZE',
  subtitle: 'NOIZE • Single',
  cover_url: '',
  url: ''
}

// Flat SVG patterns (tanpa gradient)
const PATTERN_DOT_GRID = `url("data:image/svg+xml,%3Csvg width='28' height='28' viewBox='0 0 28 28' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='14' cy='14' r='1.1' fill='rgba(255,255,255,0.055)'/%3E%3C/svg%3E")`
const PATTERN_SCANLINES = `url("data:image/svg+xml,%3Csvg width='4' height='6' viewBox='0 0 4 6' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='0' y='0' width='4' height='1' fill='rgba(255,255,255,0.035)'/%3E%3C/svg%3E")`

const EQ_BARS = [
  { h: '34%', color: 'bg-[#9D26FF]/15', delay: '0s', dur: '2.6s' },
  { h: '58%', color: 'bg-[#FF1CE3]/12', delay: '0.4s', dur: '2.2s' },
  { h: '42%', color: 'bg-[#24C6F5]/15', delay: '0.8s', dur: '2.8s' },
  { h: '76%', color: 'bg-[#9D26FF]/15', delay: '0.2s', dur: '2.4s' },
  { h: '48%', color: 'bg-[#24C6F5]/12', delay: '0.6s', dur: '2.7s' },
  { h: '66%', color: 'bg-[#FF1CE3]/15', delay: '1.0s', dur: '2.3s' },
  { h: '36%', color: 'bg-[#9D26FF]/12', delay: '0.3s', dur: '2.9s' },
  { h: '62%', color: 'bg-[#24C6F5]/15', delay: '0.7s', dur: '2.1s' },
  { h: '45%', color: 'bg-[#FF1CE3]/12', delay: '1.1s', dur: '2.5s' },
  { h: '72%', color: 'bg-[#9D26FF]/15', delay: '0.1s', dur: '2.3s' },
  { h: '50%', color: 'bg-[#24C6F5]/12', delay: '0.9s', dur: '2.6s' },
  { h: '38%', color: 'bg-[#FF1CE3]/15', delay: '0.5s', dur: '2.4s' },
  { h: '64%', color: 'bg-[#9D26FF]/15', delay: '0.25s', dur: '2.5s' },
  { h: '44%', color: 'bg-[#24C6F5]/12', delay: '0.65s', dur: '2.2s' },
  { h: '56%', color: 'bg-[#FF1CE3]/15', delay: '0.85s', dur: '2.7s' },
  { h: '32%', color: 'bg-[#9D26FF]/12', delay: '0.15s', dur: '2.8s' },
]

export const getSpotifyEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return null
  const match = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/)
  if (!match) return null
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`
}

const SectionBackground = ({ variant, titleText }) => {
  if (variant === 'A') {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: PATTERN_DOT_GRID, backgroundRepeat: 'repeat', backgroundSize: '28px 28px' }}
        />
        <svg
          viewBox="0 0 1200 240"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[115%] max-w-none select-none opacity-15"
          fill="none"
        >
          <text
            x="50%"
            y="55%"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="sans-serif"
            fontWeight="900"
            fontSize="120"
            letterSpacing="8"
            stroke="#9D26FF"
            strokeWidth="1"
            fill="none"
          >
            {String(titleText || 'NOIZE').toUpperCase()}
          </text>
        </svg>
      </div>
    )
  }

  if (variant === 'B') {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-28 px-4 flex items-end gap-2">
          {EQ_BARS.map((bar, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-t-sm animate-login-eq ${bar.color}`}
              style={{
                height: bar.h,
                animationDelay: bar.delay,
                animationDuration: bar.dur
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'C') {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: PATTERN_SCANLINES, backgroundRepeat: 'repeat', backgroundSize: '4px 6px' }}
        />
        <svg
          viewBox="0 0 400 400"
          className="absolute -right-20 top-1/2 -translate-y-1/2 w-[380px] h-[380px]"
          fill="none"
        >
          <polygon points="40,340 200,40 360,340" stroke="#24C6F5" strokeOpacity="0.14" strokeWidth="1.5" />
        </svg>
      </div>
    )
  }

  return null
}

const NewReleaseSection = ({ releaseSettings }) => {
  const [resolvedSpotify, setResolvedSpotify] = useState(null)

  const raw = releaseSettings || {}
  const songUrl = (raw.url && raw.url.trim()) || ''
  const isSpotifyUrl = Boolean(parseSpotifyInfo(songUrl))
  const hasMatchingMeta = Boolean(raw.title && raw.cover_url && raw.resolved_url === songUrl)

  useEffect(() => {
    let cancelled = false
    if (!songUrl || !isSpotifyUrl || hasMatchingMeta) {
      setResolvedSpotify(null)
      return
    }
    fetchSpotifyDetails(songUrl)
      .then((details) => {
        if (!cancelled && details) {
          setResolvedSpotify(details)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [songUrl, isSpotifyUrl, hasMatchingMeta])

  if (raw.is_active === false || !songUrl) return null

  const title = resolvedSpotify?.title || (hasMatchingMeta ? raw.title : '') || (isSpotifyUrl ? 'Loading...' : raw.title || DEFAULT_RELEASE.title)
  const typeLabel = resolvedSpotify?.type === 'album' ? 'Album' : resolvedSpotify?.type === 'playlist' ? 'Playlist' : 'Single'
  const subtitle = (hasMatchingMeta && raw.subtitle) || (resolvedSpotify ? `${resolvedSpotify.artist || 'NOIZE'} • ${typeLabel}` : DEFAULT_RELEASE.subtitle)
  const coverUrl = resolvedSpotify?.cover_url || (hasMatchingMeta ? raw.cover_url : '') || getAssetPath('/noize-logo.png')

  return (
    <section className="py-16 md:py-24 bg-[#09090B] text-white relative overflow-hidden border-t border-[#272438]">
      <SectionBackground variant={RELEASE_BG} titleText={title} />

      <div className="container mx-auto max-w-7xl px-4 relative z-10">
        {/* Section Heading */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight uppercase mb-8">
          NEW <span className="text-[#9D26FF]">RELEASE</span>
        </h2>

        {/* Release Card */}
        <div className="bg-[#13121D] rounded-2xl border border-[#272438] hover:border-[#9D26FF]/60 transition-colors duration-300 p-5 sm:p-7 md:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8 md:gap-10">
          {/* Left: Large 1:1 Cover with Solid Offset Shadow */}
          <div className="w-full max-w-[240px] sm:w-[230px] md:w-[250px] aspect-square shrink-0">
            <img
              src={coverUrl}
              alt={title}
              onError={(e) => { e.currentTarget.src = getAssetPath('/noize-logo.png') }}
              className="w-full h-full object-cover rounded-xl bg-[#09090B] border border-[#272438] shadow-[8px_8px_0px_#9D26FF]"
            />
          </div>

          {/* Right: Song Title, Artist/Type, Single CTA Button */}
          <div className="flex-1 min-w-0 w-full">
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
              {title}
            </h3>

            {subtitle && (
              <p className="text-sm sm:text-base text-zinc-400 font-medium mt-2">
                {subtitle}
              </p>
            )}

            <div className="mt-6">
              <a
                href={songUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-[#9D26FF] hover:bg-[#AA42FF] text-white text-sm font-black uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <FaSpotify className="text-lg shrink-0" />
                <span>Dengarkan</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default NewReleaseSection
