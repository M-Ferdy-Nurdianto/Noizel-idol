import { useState, useEffect } from 'react'
import { FaSpotify } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'
import { fetchSpotifyDetails, parseSpotifyInfo } from '../../lib/mediaDetector'

const DEFAULT_RELEASE = {
  is_active: true,
  title: 'NOIZE',
  subtitle: 'NOIZE • Single',
  cover_url: '',
  url: ''
}

// Flat SVG dot grid (tanpa gradient)
const PATTERN_DOT_GRID = `url("data:image/svg+xml,%3Csvg width='28' height='28' viewBox='0 0 28 28' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='14' cy='14' r='1.1' fill='rgba(255,255,255,0.055)'/%3E%3C/svg%3E")`

export const getSpotifyEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return null
  const match = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/)
  if (!match) return null
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`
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
    <section
      className="py-10 md:py-12 bg-nz-bg text-nz-text relative overflow-hidden border-t border-nz-border"
      style={{ backgroundImage: PATTERN_DOT_GRID, backgroundRepeat: 'repeat', backgroundSize: '28px 28px' }}
    >
      <div className="container mx-auto max-w-7xl px-4 relative z-10">
        {/* Section Heading */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-nz-text tracking-tight uppercase mb-4">
          NEW <span className="text-nz-primary">RELEASE</span>
        </h2>

        {/* Compact Release Card */}
        <div className="bg-nz-surface rounded-2xl border border-nz-border hover:border-[#9D26FF]/60 transition-colors duration-300 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
          {/* Left: Small Cover + Track Info */}
          <div className="flex items-center gap-4 sm:gap-5 min-w-0 flex-1">
            <img
              src={coverUrl}
              alt={title}
              onError={(e) => { e.currentTarget.src = getAssetPath('/noize-logo.png') }}
              className="w-24 h-24 sm:w-[104px] sm:h-[104px] rounded-lg object-cover bg-nz-bg border border-nz-border shrink-0"
            />

            <div className="min-w-0 flex-1">
              <h3 className="text-xl sm:text-2xl font-black text-nz-text tracking-tight truncate">
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs sm:text-sm text-nz-muted font-medium mt-1 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Right: Compact CTA Button */}
          <a
            href={songUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto h-10 px-5 rounded-full bg-nz-primary hover:bg-[#AA42FF] text-white text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 shrink-0 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <FaSpotify className="text-base shrink-0" />
            <span>Dengarkan</span>
          </a>
        </div>
      </div>
    </section>
  )
}

export default NewReleaseSection
