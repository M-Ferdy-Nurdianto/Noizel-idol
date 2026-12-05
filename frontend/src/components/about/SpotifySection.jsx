import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaPlay, FaExternalLinkAlt, FaCompactDisc } from 'react-icons/fa'
import SectionBackdrop from '../ui/SectionBackdrop'

const DEFAULT_TRACKS = [
  {
    id: 'sp-1',
    url: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT',
    title: 'Distortion of Harmony',
    artist: 'NOIZE',
    cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02baf89eb11ec7c657805d2da0',
    embed_url: 'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT'
  },
  {
    id: 'sp-2',
    url: 'https://open.spotify.com/track/7qiZfU4dY1lWllzX7mPBI3',
    title: 'Cyber Frequency (Stage Debut Mix)',
    artist: 'NOIZE',
    cover_url: '/noize-logo.png',
    embed_url: 'https://open.spotify.com/embed/track/7qiZfU4dY1lWllzX7mPBI3'
  },
  {
    id: 'sp-3',
    url: 'https://open.spotify.com/track/0VjIjW4GlULA7GV4y9a4yU',
    title: 'Future Soul Collector',
    artist: 'NOIZE',
    cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e028b52c6b9bc4e43d873869699',
    embed_url: 'https://open.spotify.com/embed/track/0VjIjW4GlULA7GV4y9a4yU'
  }
]

const SpotifySection = ({ tracks = [], customText = {} }) => {
  const displayTracks = (tracks && tracks.length > 0) ? tracks : DEFAULT_TRACKS
  const [activeEmbedTrackId, setActiveEmbedTrackId] = useState(null)
  const title = (customText.spotify_title || 'NOIZE TRACKS').replace(/\.$/, '')

  return (
    <section className="py-20 md:py-28 bg-[#9333EA] text-white relative z-20 overflow-x-clip border-t border-black/15">
      <SectionBackdrop variant="sound-grid" />
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: stacked editorial title */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-8">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="flex items-end gap-[2px] h-3.5 text-white" aria-hidden="true">
                  {[0, 1, 2, 3].map(i => (
                    <span key={i} className="pub-eq-bar" style={{ animationDelay: `${i * 0.12}s` }} />
                  ))}
                </span>
                <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-white/70 uppercase">
                  {customText.spotify_badge || 'DISCOGRAPHY'} / NOW STREAMING
                </span>
              </div>
              <h2 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-[-0.04em] uppercase leading-[0.9]">
                {title}<span className="text-[#09090B]">.</span>
              </h2>
            </div>
            <p className="text-sm text-white/80 leading-relaxed max-w-sm">
              {customText.spotify_subtitle || 'Dengarkan karya audio orisinal, single panggung, dan aransemen resmi NOIZE di Spotify.'}
            </p>
          </div>

          {/* Right: full-width numbered rows */}
          <div className="lg:col-span-8 border-t border-white/30">
            {displayTracks.map((track, idx) => {
              const isPlayingEmbed = activeEmbedTrackId === track.id
              return (
                <motion.div
                  key={track.id || idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="border-b border-white/30"
                >
                  <div className="group flex items-center gap-3 sm:gap-5 py-3 sm:py-4 transition-colors hover:bg-[#09090B]/20">
                    <span className="w-6 shrink-0 font-mono text-xs font-bold text-white transition-transform duration-300 group-hover:translate-x-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="w-14 h-14 shrink-0 overflow-hidden border border-white/30 bg-[#09090B]">
                      {track.cover_url ? (
                        <img
                          src={track.cover_url}
                          alt={track.title}
                          onError={(e) => { e.currentTarget.src = '/noize-logo.png' }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/60">
                          <FaCompactDisc size={22} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base sm:text-lg font-bold uppercase tracking-[-0.01em] truncate">
                        {track.title}
                      </h3>
                      <p className="font-mono text-[10px] uppercase tracking-widest text-white/70 truncate">
                        OFFICIAL SINGLE · {track.artist || 'NOIZE'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setActiveEmbedTrackId(isPlayingEmbed ? null : track.id)}
                        className="w-9 h-9 rounded-none border border-white/40 hover:bg-white hover:text-[#09090B] text-white flex items-center justify-center transition-colors"
                        title={isPlayingEmbed ? 'Tutup Player' : 'Putar Player Spotify'}
                      >
                        <FaPlay size={11} className="pl-0.5" />
                      </button>
                      <a
                        href={track.url}
                        target="_blank"
                        rel="noreferrer"
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-none border border-white/40 hover:bg-[#09090B] hover:border-[#09090B] text-[10px] font-mono font-bold uppercase tracking-wider transition-colors"
                      >
                        <span>OPEN SPOTIFY</span>
                        <FaExternalLinkAlt size={9} />
                      </a>
                    </div>
                  </div>

                  {isPlayingEmbed && track.embed_url && (
                    <div className="pb-4">
                      <div className="overflow-hidden border border-white/30 bg-[#09090B]">
                        <iframe
                          src={track.embed_url}
                          width="100%"
                          height="152"
                          frameBorder="0"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="rounded-none"
                          title={track.title}
                        ></iframe>
                      </div>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default SpotifySection
