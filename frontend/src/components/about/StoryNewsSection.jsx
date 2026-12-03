import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaArrowRight, FaTimes, FaNewspaper } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'
import { DEFAULT_NEWS, getNewsBadgeClass } from '../../lib/newsDefaults'

const StoryNewsSection = ({ customText = {}, news = null }) => {
  const [selectedNews, setSelectedNews] = useState(null)
  const displayNews = Array.isArray(news) ? news : DEFAULT_NEWS

  return (
    <section className="py-14 sm:py-20 container mx-auto max-w-5xl px-4 relative z-20 border-t border-nz-border">
      {/* Header */}
      <div className="text-center mb-10 sm:mb-12">
        {customText.news_badge && (
          <p className="text-xs font-semibold text-nz-primary mb-2 uppercase">
            {customText.news_badge}
          </p>
        )}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-nz-text tracking-tight uppercase">
          {(() => {
            const title = customText.news_title || 'NOIZE NEWS'
            const parts = title.trim().split(' ')
            if (parts.length > 1) {
              const last = parts.pop()
              return <>{parts.join(' ')} <span className="text-nz-primary">{last}</span></>
            }
            return title
          })()}
        </h2>
        <p className="text-xs sm:text-sm text-nz-muted mt-1 max-w-lg mx-auto">
          {customText.news_subtitle || 'Kabar dan pengumuman resmi mengenai aktivitas, jadwal, dan rilisan NOIZE.'}
        </p>
      </div>

      {/* 4 Cards atau Empty State */}
      {displayNews.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {displayNews.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.08 }}
            onClick={() => setSelectedNews(item)}
            className="group bg-nz-surface rounded-2xl border border-nz-border hover:border-[#9D26FF] transition-all overflow-hidden flex flex-col justify-between cursor-pointer shadow-sm hover:shadow-[0_8px_25px_rgba(0,0,0,0.5)]"
          >
            <div>
              <div className="relative h-40 w-full overflow-hidden bg-nz-bg">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.onerror = null
                    e.target.src = getAssetPath('/noize-logo.png')
                    e.target.className = "w-full h-full object-contain p-6 opacity-60"
                  }}
                />
                <span className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border backdrop-blur-md ${item.badgeBg || getNewsBadgeClass(item.category)}`}>
                  {item.category}
                </span>
              </div>
              <div className="p-4">
                <span className="text-[10px] font-mono text-nz-muted uppercase tracking-widest block mb-1">
                  {item.date}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-nz-text group-hover:text-nz-primary transition-colors leading-snug line-clamp-2 mb-1.5">
                  {item.title}
                </h3>
                <p className="text-[11px] text-nz-muted line-clamp-2 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-2 border-t border-nz-border/60 flex items-center justify-between text-xs font-bold text-nz-muted group-hover:text-nz-primary transition-colors">
              <span className="text-[11px]">Baca Berita</span>
              <FaArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.div>
          ))}
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-nz-surface border border-nz-border flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-nz-hover flex items-center justify-center text-nz-primary shrink-0">
              <FaNewspaper size={15} />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-nz-text">Belum Ada Berita Terbaru</p>
              <p className="text-[11px] text-nz-muted">Kabar dan pengumuman resmi seputar NOIZE akan segera diumumkan di sini.</p>
            </div>
          </div>
        </div>
      )}

      {/* News Modal */}
      <AnimatePresence>
        {selectedNews && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-nz-surface border border-nz-border rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="relative h-44 w-full bg-nz-bg">
                <img 
                  src={selectedNews.image} 
                  alt={selectedNews.title} 
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.target.onerror = null
                    e.target.src = getAssetPath('/noize-logo.png')
                  }}
                />
                <button 
                  onClick={() => setSelectedNews(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-nz-text flex items-center justify-center transition-all border border-nz-border"
                >
                  <FaTimes size={13} />
                </button>
                <span className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border backdrop-blur-md ${selectedNews.badgeBg || getNewsBadgeClass(selectedNews.category)}`}>
                  {selectedNews.category}
                </span>
              </div>
              <div className="p-5 sm:p-6 space-y-3">
                <span className="text-xs font-mono font-bold text-nz-muted uppercase tracking-widest block">
                  {selectedNews.date}
                </span>
                <h3 className="text-lg font-black text-nz-text leading-snug">
                  {selectedNews.title}
                </h3>
                <p className="text-xs sm:text-sm text-nz-text/80 leading-relaxed font-normal">
                  {selectedNews.content}
                </p>
                <div className="pt-4 border-t border-nz-border flex justify-end">
                  <button 
                    onClick={() => setSelectedNews(null)}
                    className="px-5 py-2 rounded-xl bg-nz-hover/60 hover:bg-nz-hover border border-nz-border text-xs font-bold text-nz-text transition-all"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default StoryNewsSection
