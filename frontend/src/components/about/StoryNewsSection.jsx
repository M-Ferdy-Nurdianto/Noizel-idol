import { getAssetPath } from '../../lib/pathUtils'
import { DEFAULT_NEWS, parseNewsDateParts } from '../../lib/newsDefaults'
import SectionBackdrop from '../ui/SectionBackdrop'

const StoryNewsSection = ({ customText = {}, news = null }) => {
  const displayNews = Array.isArray(news) ? news : DEFAULT_NEWS

  return (
    <section id="news" className="py-20 md:py-28 bg-[#F4F4F5] text-[#09090B] relative z-20 overflow-x-clip border-t border-black/15 scroll-mt-24">
      <SectionBackdrop variant="blueprint-arcs" />
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-black/15 pb-6 mb-2">
          <div className="lg:col-span-7">
            {customText.news_badge && (
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-black/50 block mb-2 uppercase">
                {customText.news_badge}
              </span>
            )}
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] uppercase leading-[0.95]">
              {(customText.news_title || 'NOIZE NEWS').replace(/\.$/, '')}<span className="text-[#9333EA]">.</span>
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-black/60 leading-relaxed">
            {customText.news_subtitle || 'Kabar dan pengumuman resmi mengenai aktivitas, jadwal, dan rilisan NOIZE.'}
          </p>
        </div>

        {/* 3-column press-sheet newsroom — direct-show photo + full text (no modal, no accordion) */}
        {displayNews.length === 0 ? (
          <div className="border-b border-black/15 py-8 text-sm font-mono text-black/50">
            Belum ada berita terbaru. Pengumuman resmi NOIZE akan tampil di sini.
          </div>
        ) : (
          <div className="border-x border-black/15 bg-white">
            {displayNews.map((item, idx) => {
              const itemId = item.id ?? idx
              const issueNo = String(idx + 1).padStart(2, '0')
              const dateParts = parseNewsDateParts(item.date || item.published_at || item.created_at || item.tanggal)
              const category = (item.category || item.tag || 'NOTICE').toUpperCase()
              const rawImage = item.image_url || item.image || item.thumbnail || item.cover_url || ''
              const imageUrl = rawImage ? getAssetPath(rawImage) : ''
              const bodyText = item.content || item.description || item.body || item.summary || ''
              const externalUrl = item.link || item.url || item.external_url || ''

              return (
                <article
                  key={itemId}
                  className="grid grid-cols-1 lg:grid-cols-12 border-b border-black/15 lg:divide-x lg:divide-black/15"
                >
                  {/* COL 1 — press calendar stamp: issue no. + giant MM.DD + YYYY / DAY + category */}
                  <div className="lg:col-span-2 p-5 sm:p-6 flex flex-row lg:flex-col items-center lg:items-start justify-between lg:justify-start gap-4 border-b lg:border-b-0 border-black/15">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-black/50 mb-2">
                        NO. {issueNo}
                      </p>
                      <div className="text-3xl sm:text-4xl font-bold font-mono tracking-tighter leading-none text-[#09090B]">
                        {dateParts.monthDay}
                      </div>
                      <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-black/50 mt-1.5">
                        {dateParts.year}{dateParts.dayName ? ` / ${dateParts.dayName}` : ''}
                      </p>
                    </div>
                    <span className="inline-block lg:mt-5 px-2.5 py-1 bg-[#9333EA] text-white font-mono text-[10px] font-bold tracking-[0.2em] uppercase rounded-none w-fit">
                      {category}
                    </span>
                  </div>

                  {/* COL 2 — direct-show 3:4 poster (no modal, no hover zoom) */}
                  {imageUrl && (
                    <div className="lg:col-span-3 p-5 sm:p-6 flex items-start justify-center border-b lg:border-b-0 border-black/15">
                      <div className="w-full max-w-[240px] lg:max-w-none aspect-[3/4] overflow-hidden rounded-none border border-black/10 bg-[#F4F4F5]">
                        <img
                          src={imageUrl}
                          alt={item.title || 'NOIZE News'}
                          className="w-full h-full object-cover object-center"
                          loading="lazy"
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = getAssetPath('/noize-logo.png') }}
                        />
                      </div>
                    </div>
                  )}

                  {/* COL 3 — editorial press release */}
                  <div className={`${imageUrl ? 'lg:col-span-7' : 'lg:col-span-10'} p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-6`}>
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#9333EA] mb-2.5">
                        OFFICIAL ANNOUNCEMENT // {dateParts.full}
                      </p>

                      <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold uppercase tracking-tight leading-snug text-[#09090B]">
                        {item.title}
                      </h3>

                      <div className="w-10 h-[2px] bg-[#9333EA] my-4" aria-hidden="true" />

                      {bodyText && (
                        <div className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-black/80 max-w-2xl">
                          {bodyText}
                        </div>
                      )}
                    </div>

                    {externalUrl && (
                      <div className="pt-4 border-t border-black/15">
                        <a
                          href={externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none border border-black/20 bg-white text-[#09090B] hover:bg-[#9333EA] hover:border-[#9333EA] hover:text-white font-mono text-[11px] font-bold tracking-widest uppercase transition-colors"
                        >
                          <span>OFFICIAL LINK</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default StoryNewsSection
