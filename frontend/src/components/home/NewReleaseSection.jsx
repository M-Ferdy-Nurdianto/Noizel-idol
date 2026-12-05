import { useState, useEffect } from 'react'
import { getAssetPath } from '../../lib/pathUtils'
import { fetchSpotifyDetails, parseSpotifyInfo } from '../../lib/mediaDetector'
import { useSocialLinks } from '../../hooks/useSocialLinks'
import SectionBackdrop from '../ui/SectionBackdrop'

const DEFAULT_RELEASE = {
  is_active: true,
  title: 'NOIZE',
  subtitle: 'NOIZE • Single',
  cover_url: '',
  url: ''
}

export const getSpotifyEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return null
  const match = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/)
  if (!match) return null
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`
}

const NewReleaseSection = ({ releaseSettings }) => {
  const [resolvedSpotify, setResolvedSpotify] = useState(null)
  const { getLink } = useSocialLinks()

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

  const socials = [
    { label: 'INSTAGRAM', href: getLink('instagram') },
    { label: 'YOUTUBE', href: getLink('youtube') },
    { label: 'TIKTOK', href: getLink('tiktok') },
    { label: 'X / TWITTER', href: getLink('twitter') },
  ]

  return (
    <>
      <section className="py-20 bg-[#9333EA] text-white relative overflow-x-clip border-t border-black/15">
        <SectionBackdrop variant="sound-grid" />
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-0 bottom-0 hidden md:block pub-text-stroke-light font-display text-[10rem] leading-none font-bold tracking-tighter"
        >
          SOUND
        </span>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* Left 4 cols: equalizer + stacked title + sub-caption */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="flex items-end gap-[2px] h-3.5" aria-hidden="true">
                  {[0, 1, 2, 3].map(i => (
                    <span key={i} className="pub-eq-bar" style={{ animationDelay: `${i * 0.12}s` }} />
                  ))}
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white">
                  NEW RELEASE
                </span>
              </div>
              <h2 className="font-display text-5xl xl:text-6xl font-bold text-white tracking-[-0.03em] uppercase leading-[0.9]">
                LISTEN.
                <br />
                NOW.
              </h2>
              <p className="mt-5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-white/75 leading-relaxed">
                Official {typeLabel} — Out Now on All Streaming Platforms
              </p>
            </div>

            {/* Center 3 cols: commanding square cover art */}
            <div className="lg:col-span-3 flex justify-center lg:justify-start">
              <img
                src={coverUrl}
                alt={title}
                onError={(e) => { e.currentTarget.src = getAssetPath('/noize-logo.png') }}
                className="w-full max-w-[240px] aspect-square rounded-none object-cover bg-[#09090B] border-2 border-white/40"
              />
            </div>

            {/* Right 5 cols: numbered left-aligned rows */}
            <div className="lg:col-span-5 flex flex-col justify-center border-y border-white/30">
              <a
                href={songUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 sm:gap-6 px-3 sm:px-4 py-5 sm:py-6 border-b border-white/30 hover:bg-[#09090B] transition-colors"
              >
                <span className="w-6 shrink-0 font-mono text-xs font-bold text-white/70">01</span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xl sm:text-3xl font-bold uppercase tracking-[-0.02em] leading-none truncate text-white">
                    {title}
                  </p>
                  <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/70 truncate">
                    {subtitle}
                  </p>
                </div>
                <span className="font-display text-2xl font-bold text-white pub-arrow-kinetic">↗</span>
              </a>

              <a
                href={songUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 sm:gap-6 px-3 sm:px-4 py-5 sm:py-6 hover:bg-[#09090B] transition-colors"
              >
                <span className="w-6 shrink-0 font-mono text-xs font-bold text-white/70">02</span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xl sm:text-3xl font-bold uppercase tracking-[-0.02em] leading-none text-white">
                    STREAM ON SPOTIFY
                  </p>
                  <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                    OFFICIAL AUDIO / NOIZE
                  </p>
                </div>
                <span className="font-display text-2xl font-bold text-white pub-arrow-kinetic">↗</span>
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* Attached jet-black hairline social grid */}
      <div className="bg-[#09090B] text-white border-b border-white/15">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y divide-white/15">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#9333EA] transition-colors"
            >
              <div className="min-w-0">
                <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white/50 group-hover:text-white/80">
                  OFFICIAL
                </span>
                <span className="block font-display text-xs sm:text-sm font-bold uppercase tracking-[0.14em] truncate">
                  {social.label}
                </span>
              </div>
              <span className="font-display text-lg font-bold pub-arrow-kinetic">↗</span>
            </a>
          ))}
        </div>
      </div>
    </>
  )
}

export default NewReleaseSection
