import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaPlay, FaExternalLinkAlt, FaTimes } from 'react-icons/fa'
import { useSocialLinks } from '../../hooks/useSocialLinks'
import SectionBackdrop from '../ui/SectionBackdrop'

const DEFAULT_VIDEOS = [
  {
    id: 'yt-1',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'NOIZE - Stage Debut Showcase & Intro Video',
    video_id: 'dQw4w9WgXcQ',
    thumbnail_url: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
  },
  {
    id: 'yt-2',
    url: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
    title: 'NOIZE - Distortion of Harmony Official Teaser',
    video_id: 'kJQP7kiw5Fk',
    thumbnail_url: 'https://img.youtube.com/vi/kJQP7kiw5Fk/hqdefault.jpg'
  }
]

const YouTubeSection = ({ videos = [], customText = {} }) => {
  const displayVideos = (videos && videos.length > 0) ? videos : DEFAULT_VIDEOS
  const [activeVideoModal, setActiveVideoModal] = useState(null)
  const { getLink } = useSocialLinks()

  const featuredVideo = displayVideos[0]
  const stackVideos = displayVideos.slice(1, 4) // right column: videos #2–#4
  const archiveVideos = displayVideos.slice(4) // videos #5+ flow into the archive grid
  const hasStack = stackVideos.length > 0

  // Standard vertical card — used for the large featured slot and the archive grid.
  const renderStandardCard = (video, index, kicker = 'OFFICIAL VIDEO') => (
    <motion.div
      key={video.id || `std-${index}`}
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="group flex flex-col h-full border border-[var(--pub-border)] bg-[var(--pub-bg)] rounded-none hover:border-[#9333EA] transition-colors overflow-hidden"
    >
      <div
        onClick={() => setActiveVideoModal(video)}
        className="relative aspect-video w-full overflow-hidden bg-black cursor-pointer shrink-0"
      >
        <img
          src={video.thumbnail_url}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-[#9333EA] text-white text-[11px] font-mono font-bold tracking-widest uppercase pointer-events-none">
          <FaPlay size={9} />
          <span>PLAY</span>
        </span>
        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-none text-[10px] font-mono font-bold bg-black/80 text-white border border-white/20">
          HD
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4 border-t border-[var(--pub-border)]">
        <div className="min-w-0">
          <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-[var(--pub-muted)] block mb-2">
            {String(index + 1).padStart(2, '0')} // {kicker}
          </span>
          <h3 className="font-display text-base sm:text-lg lg:text-xl font-bold leading-snug line-clamp-2 uppercase tracking-[-0.01em] text-[var(--pub-fg)] group-hover:text-[#9333EA] transition-colors">
            {video.title}
          </h3>
        </div>
        <div className="flex items-center justify-between pt-3 border-t border-[var(--pub-border)]">
          <button
            type="button"
            onClick={() => setActiveVideoModal(video)}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--pub-fg)] hover:text-[#9333EA] transition-colors"
          >
            <FaPlay size={9} />
            <span>PLAY VIDEO</span>
          </button>
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none border border-[var(--pub-border)] hover:bg-[#9333EA] hover:border-[#9333EA] text-[var(--pub-fg)] hover:text-white text-[10px] font-mono font-bold uppercase tracking-wider transition-colors shrink-0"
          >
            <span>YOUTUBE</span>
            <FaExternalLinkAlt size={8} />
          </a>
        </div>
      </div>
    </motion.div>
  )

  // Compact horizontal card — used for the stacked videos #2–#4.
  const renderCompactCard = (video, index) => (
    <motion.div
      key={video.id || `compact-${index}`}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="group flex flex-row border border-[var(--pub-border)] bg-[var(--pub-bg)] rounded-none hover:border-[#9333EA] transition-colors overflow-hidden"
    >
      <div
        onClick={() => setActiveVideoModal(video)}
        className="relative w-36 sm:w-44 shrink-0 overflow-hidden bg-black cursor-pointer"
      >
        <img
          src={video.thumbnail_url}
          alt={video.title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-9 h-9 bg-[#9333EA] text-white flex items-center justify-center rounded-none">
            <FaPlay size={11} />
          </span>
        </span>
      </div>
      <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-3">
        <div className="min-w-0">
          <span className="font-mono text-[10px] font-bold tracking-[0.2em] uppercase text-[var(--pub-muted)] block mb-1.5">
            {String(index + 1).padStart(2, '0')} // OFFICIAL VIDEO
          </span>
          <h3 className="font-display text-sm sm:text-base font-bold leading-snug line-clamp-2 uppercase tracking-[-0.01em] text-[var(--pub-fg)] group-hover:text-[#9333EA] transition-colors">
            {video.title}
          </h3>
        </div>
        <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[var(--pub-border)]">
          <button
            type="button"
            onClick={() => setActiveVideoModal(video)}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--pub-fg)] hover:text-[#9333EA] transition-colors"
          >
            <FaPlay size={9} />
            <span>PLAY</span>
          </button>
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-none border border-[var(--pub-border)] hover:bg-[#9333EA] hover:border-[#9333EA] text-[var(--pub-fg)] hover:text-white text-[10px] font-mono font-bold uppercase tracking-wider transition-colors shrink-0"
          >
            <span>YOUTUBE</span>
            <FaExternalLinkAlt size={8} />
          </a>
        </div>
      </div>
    </motion.div>
  )

  return (
    <section className="py-20 md:py-28 bg-[var(--pub-bg)] text-[var(--pub-fg)] relative z-20 overflow-x-clip border-t border-[var(--pub-border)]">
      <SectionBackdrop variant="waveform" />
      <span
        aria-hidden="true"
        className="pointer-events-none select-none hidden xl:block absolute right-2 top-1/2 -translate-y-1/2 [writing-mode:vertical-rl] pub-text-stroke opacity-20 font-display text-4xl font-bold uppercase tracking-[0.2em]"
      >
        VISUAL ARCHIVE
      </span>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--pub-border)] mb-10">
          <div>
            {customText.youtube_badge && (
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[var(--pub-muted)] block mb-2 uppercase">
                {customText.youtube_badge}
              </span>
            )}
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-[var(--pub-fg)] tracking-[-0.03em] uppercase leading-[0.95]">
              {(customText.youtube_title || 'OFFICIAL VIDEOS').replace(/\.$/, '')}<span className="text-[#9333EA]">.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-[var(--pub-muted)] leading-relaxed">
              {customText.youtube_subtitle || 'Tonton dokumentasi panggung, visualizer single, dan video musik resmi NOIZE.'}
            </p>
          </div>
          <a
            href={getLink('youtube') || 'https://www.youtube.com'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-none border border-[var(--pub-border)] px-5 py-3 font-mono text-xs font-bold tracking-widest uppercase text-[var(--pub-fg)] hover:bg-[#9333EA] hover:border-[#9333EA] hover:text-white transition-colors shrink-0 self-start md:self-auto"
          >
            <span>VIEW ALL ON YOUTUBE</span>
            <FaExternalLinkAlt size={10} />
          </a>
        </div>

        {/* Featured + stacked layout: 1 large video (left) with up to 3 compact videos (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className={hasStack ? 'lg:col-span-7' : 'lg:col-span-12 lg:max-w-4xl lg:mx-auto lg:w-full'}>
            {renderStandardCard(featuredVideo, 0, 'FEATURED VIDEO')}
          </div>

          {hasStack && (
            <div className="lg:col-span-5 flex flex-col gap-6 lg:justify-between">
              {stackVideos.map((video, i) => renderCompactCard(video, i + 1))}
            </div>
          )}
        </div>

        {/* Archive grid — videos #5+ flow into a 3-column grid */}
        {archiveVideos.length > 0 && (
          <div className="mt-6 lg:mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {archiveVideos.map((video, i) => renderStandardCard(video, i + 4))}
          </div>
        )}
      </div>

      {/* Video Modal Player */}
      <AnimatePresence>
        {activeVideoModal && (
          <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4" onClick={() => setActiveVideoModal(null)}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[var(--pub-surface)] border border-[var(--pub-border)] rounded-none max-w-3xl w-full overflow-hidden flex flex-col"
            >
              <div className="p-4 bg-[var(--pub-surface)] border-b border-[var(--pub-border)] flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-bold text-[var(--pub-fg)] truncate max-w-md uppercase tracking-wider">
                  {activeVideoModal.title}
                </span>
                <button
                  onClick={() => setActiveVideoModal(null)}
                  className="w-8 h-8 rounded-none border border-[var(--pub-border)] hover:bg-[#9333EA] hover:border-[#9333EA] text-[var(--pub-fg)] hover:text-white flex items-center justify-center transition-colors shrink-0"
                  aria-label="Close video"
                >
                  <FaTimes size={13} />
                </button>
              </div>

              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideoModal.video_id}?autoplay=1`}
                  title={activeVideoModal.title}
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                ></iframe>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default YouTubeSection
