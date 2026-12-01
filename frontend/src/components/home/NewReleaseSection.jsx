import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaPlay, FaSpotify, FaExternalLinkAlt, FaMusic, FaTimes } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'

const DEFAULT_NEW_RELEASE = {
  is_active: true,
  badge: 'NEW RELEASE',
  title: 'Distortion of Harmony',
  subtitle: 'NOIZE • Single',
  cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02baf89eb11ec7c657805d2da0',
  url: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT'
}

export const getSpotifyEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return null
  const match = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/)
  if (!match) return null
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`
}

const NewReleaseSection = ({ releaseSettings }) => {
  const [showEmbed, setShowEmbed] = useState(false)

  const data = {
    ...DEFAULT_NEW_RELEASE,
    ...(releaseSettings || {})
  }

  if (data.is_active === false) return null

  const badge = data.badge?.trim() || 'NEW RELEASE'
  const title = data.title?.trim() || 'Distortion of Harmony'
  const subtitle = data.subtitle?.trim() || ''
  const coverUrl = data.cover_url?.trim() || getAssetPath('/noize-logo.png')
  const songUrl = data.url?.trim() || ''
  const embedUrl = getSpotifyEmbedUrl(songUrl)
  const isSpotify = Boolean(embedUrl || (songUrl && songUrl.includes('spotify.com')))

  const handleActionClick = () => {
    if (embedUrl) {
      setShowEmbed(prev => !prev)
    } else if (songUrl) {
      window.open(songUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <section className="py-8 md:py-10 px-4 relative z-40 border-t border-[#272438]/80 bg-[#09090B]/60 backdrop-blur-sm">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="relative rounded-2xl bg-gradient-to-r from-[#13121D] via-[#171525] to-[#13121D] border border-white/10 hover:border-[#9D26FF]/40 transition-all duration-300 shadow-[0_10px_35px_rgba(0,0,0,0.45)] overflow-hidden"
        >
          {/* Subtle ambient accent */}
          <div className="absolute -right-12 -top-12 w-40 h-40 bg-[#9D26FF]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-12 -bottom-12 w-36 h-36 bg-[#24C6F5]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 p-3.5 sm:p-4 flex items-center justify-between gap-3 sm:gap-5">
            {/* Left: Cover + Title + Minimal Text */}
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
              <button
                type="button"
                onClick={handleActionClick}
                disabled={!songUrl && !embedUrl}
                className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-[#09090B] border border-white/10 shrink-0 group focus:outline-none"
                title={embedUrl ? 'Putar preview' : songUrl ? 'Buka lagu' : title}
              >
                <img
                  src={coverUrl}
                  alt={title}
                  onError={(e) => { e.currentTarget.src = getAssetPath('/noize-logo.png') }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {(embedUrl || songUrl) && (
                  <span className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <FaPlay className="text-white text-xs translate-x-0.5" />
                  </span>
                )}
              </button>

              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#9D26FF]/15 border border-[#9D26FF]/30 text-[#C084FC] text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] mb-1">
                  <FaMusic className="text-[8px]" />
                  <span>{badge}</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-white truncate tracking-tight">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-[11px] sm:text-xs text-zinc-400 truncate font-medium">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Compact Action Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {songUrl && (
                <a
                  href={songUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-zinc-300 hover:text-white transition-all"
                  title="Buka di platform musik"
                >
                  {isSpotify ? <FaSpotify className="text-[#1DB954] text-sm" /> : <FaExternalLinkAlt className="text-[10px]" />}
                  <span>Listen</span>
                </a>
              )}

              {(embedUrl || songUrl) && (
                <button
                  type="button"
                  onClick={handleActionClick}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 ${
                    isSpotify
                      ? 'bg-[#1DB954] hover:bg-[#1ed760] text-black shadow-[#1DB954]/25'
                      : 'bg-[#9D26FF] hover:bg-[#8A1AD6] text-white shadow-[#9D26FF]/30'
                  }`}
                  title={embedUrl ? (showEmbed ? 'Tutup Player' : 'Putar Lagu') : 'Buka Lagu'}
                >
                  {showEmbed ? <FaTimes className="text-sm" /> : <FaPlay className="text-xs translate-x-0.5" />}
                </button>
              )}
            </div>
          </div>

          {/* Expandable Compact Spotify Embed */}
          <AnimatePresence>
            {showEmbed && embedUrl && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden border-t border-white/10 bg-[#09090B]/80"
              >
                <div className="p-3">
                  <iframe
                    src={embedUrl}
                    width="100%"
                    height="80"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    title={`${title} Spotify Player`}
                    className="rounded-xl"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}

export default NewReleaseSection
