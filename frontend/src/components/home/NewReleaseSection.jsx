import { motion } from 'framer-motion'
import { FaSpotify } from 'react-icons/fa'

const DEFAULT_SPOTIFY_URL = 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT'

export const getSpotifyEmbedUrl = (url) => {
  if (!url || typeof url !== 'string') return null
  const match = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/)
  if (!match) return null
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`
}

const NewReleaseSection = ({ releaseSettings }) => {
  const data = releaseSettings || {}
  if (data.is_active === false) return null

  const badge = data.badge?.trim() || 'NEW RELEASE'
  const songUrl = data.url?.trim() || DEFAULT_SPOTIFY_URL
  const embedUrl = getSpotifyEmbedUrl(songUrl)

  if (!embedUrl) return null

  return (
    <section className="py-8 md:py-10 px-4 relative z-40 border-t border-[#272438]/80 bg-[#09090B]">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl bg-[#13121D] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-xl"
        >
          {/* Left: Compact Label */}
          <div className="flex items-center gap-3 sm:w-44 shrink-0">
            <div className="w-10 h-10 rounded-full bg-[#1DB954]/10 border border-[#1DB954]/30 flex items-center justify-center text-[#1DB954] shrink-0">
              <FaSpotify className="text-lg" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#9D26FF] uppercase tracking-[0.2em]">
                NOIZE
              </p>
              <h3 className="text-sm font-black text-white uppercase tracking-tight leading-tight">
                {badge}
              </h3>
            </div>
          </div>

          {/* Right: Direct Spotify Track Embed */}
          <div className="flex-1 min-w-0">
            <iframe
              src={embedUrl}
              width="100%"
              height="152"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              title={badge}
              className="rounded-xl block w-full"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default NewReleaseSection
