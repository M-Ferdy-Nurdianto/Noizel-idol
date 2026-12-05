import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaMapMarkerAlt, FaClock, FaArrowRight, FaCalendarAlt, FaTimes, FaCamera } from 'react-icons/fa'
import { getAssetPath } from '../../lib/pathUtils'
import { formatMemberName } from '../../lib/memberUtils'
import { DEFAULT_NEWS, parseNewsDateParts } from '../../lib/newsDefaults'
import SectionBackdrop from '../ui/SectionBackdrop'

const ScheduleSection = ({ loading = false, events = [], newsList = null, navigate }) => {
  const [showFullSchedule, setShowFullSchedule] = useState(false)
  const displayNews = (Array.isArray(newsList) ? newsList : DEFAULT_NEWS).slice(0, 3)

  // Order cheki for a specific show, landing on the shop cheki tab.
  const goToShop = (eventId) => {
    const query = eventId ? `?tab=cheki&event=${encodeURIComponent(eventId)}` : '?tab=cheki'
    navigate(`/shop${query}`)
  }

  const currentYear = new Date().getFullYear()
  const monthMap = {
    'Januari': 0, 'Februari': 1, 'Maret': 2, 'April': 3, 'Mei': 4, 'Juni': 5,
    'Juli': 6, 'Agustus': 7, 'September': 8, 'Oktober': 9, 'November': 10, 'Desember': 11
  }
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const upcomingList = (events || [])
    .filter(e => {
      if (e.is_past) return false
      const mIdx = monthMap[e.bulan] !== undefined ? monthMap[e.bulan] : 0
      const eventDate = new Date(e.tahun || currentYear, mIdx, e.tanggal || 1)
      return eventDate >= today
    })
    .sort((a, b) => {
      const mA = monthMap[a.bulan] !== undefined ? monthMap[a.bulan] : 0
      const mB = monthMap[b.bulan] !== undefined ? monthMap[b.bulan] : 0
      const dateA = new Date(a.tahun || currentYear, mA, a.tanggal || 1)
      const dateB = new Date(b.tahun || currentYear, mB, b.tanggal || 1)
      return dateA - dateB
    })
    .slice(0, 3)

  const formatEventDate = (event) => {
    const mIdx = monthMap[event.bulan] !== undefined ? monthMap[event.bulan] : 0
    const year = event.tahun || currentYear
    const day = String(event.tanggal || 1).padStart(2, '0')
    const month = String(mIdx + 1).padStart(2, '0')
    return `${year}.${month}.${day}`
  }

  return (
    <section id="schedule" className="py-20 md:py-28 bg-[var(--pub-bg)] text-[var(--pub-fg)] relative overflow-x-clip border-t border-[var(--pub-border)]">
      <SectionBackdrop variant="waveform" />
      <span
        aria-hidden="true"
        className="pointer-events-none select-none hidden xl:block absolute right-2 top-1/2 -translate-y-1/2 [writing-mode:vertical-rl] pub-text-stroke opacity-20 font-display text-4xl font-bold uppercase tracking-[0.2em]"
      >
        STAGE CALENDAR // LIVE
      </span>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">

        {/* NEXT SHOWS — primary live-stage spotlight */}
        <div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-[var(--pub-border)] pb-6">
            <div>
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[var(--pub-muted)] block mb-2 uppercase">
                01 // STAGE CALENDAR
              </span>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none hidden lg:block absolute left-2 -top-2 pub-text-stroke opacity-[0.07] font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] uppercase leading-[0.95] whitespace-nowrap"
                >
                  NEXT SHOWS.
                </span>
                <h2 className="relative font-display text-4xl sm:text-5xl md:text-6xl font-bold text-[var(--pub-fg)] tracking-[-0.03em] uppercase leading-[0.95]">
                  NEXT SHOWS.
                </h2>
              </div>
            </div>

            <button
              onClick={() => setShowFullSchedule(true)}
              className="group inline-flex items-center gap-3 px-5 py-3 rounded-none border border-[var(--pub-border)] hover:border-[#9333EA] hover:bg-[#9333EA] text-[var(--pub-fg)] hover:text-white font-mono text-[11px] font-bold uppercase tracking-[0.16em] transition-colors"
            >
              <span>FULL SCHEDULE</span>
              <FaArrowRight size={10} className="pub-arrow-kinetic" />
            </button>
          </div>

          {upcomingList.length > 0 ? (
            <div className="border-t border-[var(--pub-border)]">
              {upcomingList.map((event, index) => {
                const isSpecial = Boolean(event.is_special || event.type === 'special' || event.theme_name)
                const inverted = index === 0
                const lineupList = (event.event_lineup || [])
                  .map(el => {
                    const m = el.members || el
                    return {
                      id: m.id || el.member_id,
                      name: formatMemberName(m.nama_panggung || m.name || ''),
                      image: m.image_url || null,
                      color: m.color || '#9333EA'
                    }
                  })
                  .filter(m => m.name)

                return (
                  <div
                    key={event.id}
                    onClick={() => goToShop(event.id)}
                    className={`group grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-6 px-4 sm:px-6 py-6 cursor-pointer transition-colors border-b border-[var(--pub-border)] ${
                      inverted
                        ? 'bg-[var(--pub-fg)] text-[var(--pub-bg)]'
                        : 'bg-[var(--pub-bg)] text-[var(--pub-fg)] hover:bg-[var(--pub-surface)]'
                    }`}
                  >
                    {/* Date */}
                    <div className="md:col-span-2 flex items-center md:block gap-3">
                      <span className={`font-mono text-lg sm:text-xl font-bold tracking-tight ${inverted ? 'text-[var(--pub-bg)]' : 'text-[var(--pub-fg)]'}`}>
                        {formatEventDate(event)}
                      </span>
                      {isSpecial && (
                        <span className="mt-1 inline-block px-2 py-0.5 border border-[#9333EA] text-[#9333EA] text-[9px] font-mono font-bold uppercase tracking-wider">
                          {event.theme_name || 'SPECIAL'}
                        </span>
                      )}
                    </div>

                    {/* Name + meta */}
                    <div className="md:col-span-5 min-w-0">
                      <h3 className={`font-display text-xl sm:text-2xl font-bold uppercase tracking-[-0.02em] truncate ${inverted ? 'text-[var(--pub-bg)]' : 'text-[var(--pub-fg)] group-hover:text-[#9333EA]'} transition-colors`}>
                        {event.nama}
                      </h3>
                      <div className={`mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs ${inverted ? 'text-[var(--pub-bg)] opacity-60' : 'text-[var(--pub-muted)]'}`}>
                        {event.lokasi && (
                          <span className="flex items-center gap-1.5 min-w-0">
                            <FaMapMarkerAlt size={10} className="shrink-0" />
                            <span className="truncate">{event.lokasi}</span>
                          </span>
                        )}
                        {event.event_time && (
                          <span className="flex items-center gap-1.5 shrink-0">
                            <FaClock size={10} className="shrink-0" />
                            <span>{event.event_time}</span>
                          </span>
                        )}
                        {event.cheki_time && (
                          <span className="flex items-center gap-1.5 shrink-0">
                            <FaCamera size={10} className="shrink-0" />
                            <span>CHEKI {event.cheki_time}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Lineup */}
                    <div className="md:col-span-2 flex items-center gap-2 min-w-0">
                      {lineupList.length > 0 ? (
                        <>
                          <div className="flex items-center gap-1 shrink-0">
                            {lineupList.map(member => (
                              <div
                                key={member.id}
                                className={`w-6 h-6 overflow-hidden border ${inverted ? 'border-black/20' : 'border-[var(--pub-border)]'} shrink-0`}
                                title={member.name}
                              >
                                {member.image ? (
                                  <img
                                    src={getAssetPath(member.image)}
                                    alt={member.name}
                                    className="w-full h-full object-cover object-top"
                                    onError={(e) => {
                                      e.target.style.display = 'none'
                                      const fallback = e.target.nextElementSibling
                                      if (fallback) fallback.style.display = 'flex'
                                    }}
                                  />
                                ) : null}
                                <div
                                  className="w-full h-full items-center justify-center text-[8px] font-bold text-white shrink-0"
                                  style={{
                                    backgroundColor: member.color || '#9333EA',
                                    display: member.image ? 'none' : 'flex'
                                  }}
                                >
                                  {member.name.charAt(0).toUpperCase()}
                                </div>
                              </div>
                            ))}
                          </div>
                          <span className={`text-xs truncate ${inverted ? 'text-[var(--pub-bg)] opacity-60' : 'text-[var(--pub-muted)]'}`}>
                            {lineupList.map(m => m.name).join(' · ')}
                          </span>
                        </>
                      ) : (
                        <span className={`font-mono text-[10px] uppercase tracking-wider ${inverted ? 'text-[var(--pub-bg)] opacity-50' : 'text-[var(--pub-muted)]'}`}>
                          LINEUP TBA
                        </span>
                      )}
                    </div>

                    {/* CTA */}
                    <div className="md:col-span-3 flex md:justify-end">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); goToShop(event.id) }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#9333EA] hover:bg-[#7E22CE] text-white font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors"
                      >
                        <span>ORDER CHEKI</span>
                        <FaArrowRight size={10} className="pub-arrow-kinetic" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : loading ? (
            <div aria-hidden="true" className="border-t border-[var(--pub-border)]">
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 md:gap-6 px-4 sm:px-6 py-6 border-b border-[var(--pub-border)]"
                >
                  <div className="pub-skel md:col-span-2 w-28 h-5" />
                  <div className="md:col-span-5 space-y-2">
                    <div className="pub-skel w-2/3 h-6" />
                    <div className="pub-skel w-1/2 h-3" />
                  </div>
                  <div className="pub-skel md:col-span-2 w-24 h-5" />
                  <div className="md:col-span-3 flex md:justify-end">
                    <div className="pub-skel w-32 h-10" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="border-b border-[var(--pub-border)] py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <FaCalendarAlt className="text-[var(--pub-muted)] shrink-0" size={16} />
                <div>
                  <p className="text-sm font-bold text-[var(--pub-fg)]">Belum Ada Jadwal Event Mendatang</p>
                  <p className="text-xs text-[var(--pub-muted)]">Jadwal panggung berikutnya akan diumumkan melalui News &amp; media sosial.</p>
                </div>
              </div>
              <button
                onClick={() => goToShop()}
                className="self-start sm:self-auto px-5 py-3 rounded-none border border-[var(--pub-border)] hover:border-[#9333EA] hover:bg-[#9333EA] text-[var(--pub-fg)] hover:text-white font-mono text-[11px] font-bold uppercase tracking-[0.16em] transition-colors shrink-0"
              >
                ORDER CHEKI
              </button>
            </div>
          )}
        </div>

        {/* LATEST NEWS — secondary editorial rows */}
        <div className="border-t border-[var(--pub-border)] pt-16 mt-16">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-[var(--pub-border)] pb-6">
            <div>
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[var(--pub-muted)] block mb-2 uppercase">
                02 // NEWSROOM
              </span>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-[var(--pub-fg)] tracking-[-0.03em] uppercase leading-[0.95]">
                LATEST NEWS.
              </h2>
            </div>

            <button
              onClick={() => navigate('/story#news')}
              className="group inline-flex items-center gap-3 px-5 py-3 rounded-none border border-[var(--pub-border)] hover:border-[#9333EA] hover:bg-[#9333EA] text-[var(--pub-fg)] hover:text-white font-mono text-[11px] font-bold uppercase tracking-[0.16em] transition-colors"
            >
              <span>ALL NEWS</span>
              <FaArrowRight size={10} className="pub-arrow-kinetic" />
            </button>
          </div>

          {displayNews.length === 0 ? (
            <div className="border-y border-[var(--pub-border)] py-8 text-sm font-mono text-[var(--pub-muted)]">
              Belum ada berita terbaru. Pengumuman resmi NOIZE akan tampil di sini.
            </div>
          ) : (
            <div className="border-x border-[var(--pub-border)] bg-[var(--pub-bg)]/95">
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
                    className="grid grid-cols-1 lg:grid-cols-12 border-b border-[var(--pub-border)] lg:divide-x lg:divide-[var(--pub-border)]"
                  >
                    {/* COL 1 — press calendar stamp: issue no. + giant MM.DD + YYYY / DAY + category */}
                    <div className="lg:col-span-2 p-5 sm:p-6 flex flex-row lg:flex-col items-center lg:items-start justify-between lg:justify-start gap-4 border-b lg:border-b-0 border-[var(--pub-border)]">
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--pub-muted)] mb-2">
                          NO. {issueNo}
                        </p>
                        <div className="text-3xl sm:text-4xl font-bold font-mono tracking-tighter leading-none text-[var(--pub-fg)]">
                          {dateParts.monthDay}
                        </div>
                        <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[var(--pub-muted)] mt-1.5">
                          {dateParts.year}{dateParts.dayName ? ` / ${dateParts.dayName}` : ''}
                        </p>
                      </div>
                      <span className="inline-block lg:mt-5 px-2.5 py-1 bg-[#9333EA] text-white font-mono text-[10px] font-bold tracking-[0.2em] uppercase rounded-none w-fit">
                        {category}
                      </span>
                    </div>

                    {/* COL 2 — direct-show 3:4 poster (no modal, no hover zoom) */}
                    {imageUrl && (
                      <div className="lg:col-span-3 p-5 sm:p-6 flex items-start justify-center border-b lg:border-b-0 border-[var(--pub-border)]">
                        <div className="w-full max-w-[240px] lg:max-w-none aspect-[3/4] overflow-hidden rounded-none border border-[var(--pub-border)] bg-[var(--pub-surface)]">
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

                        <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold uppercase tracking-tight leading-snug text-[var(--pub-fg)]">
                          {item.title}
                        </h3>

                        <div className="w-10 h-[2px] bg-[#9333EA] my-4" aria-hidden="true" />

                        {bodyText && (
                          <div className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-[var(--pub-fg)]/85 max-w-2xl">
                            {bodyText}
                          </div>
                        )}
                      </div>

                      {externalUrl && (
                        <div className="pt-4 border-t border-[var(--pub-border)]">
                          <a
                            href={externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none border border-[var(--pub-border)] bg-[var(--pub-bg)] text-[var(--pub-fg)] hover:bg-[#9333EA] hover:border-[#9333EA] hover:text-white font-mono text-[11px] font-bold tracking-widest uppercase transition-colors"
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

      </div>

      {/* Full Schedule Modal */}
      <AnimatePresence>
        {showFullSchedule && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowFullSchedule(false)}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[var(--pub-bg)] text-[var(--pub-fg)] border border-[var(--pub-border)] rounded-none max-w-2xl w-full max-h-[85vh] overflow-y-auto flex flex-col"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[var(--pub-border)] px-5 sm:px-6 py-4 sticky top-0 bg-[var(--pub-bg)] z-10">
                <div>
                  <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[var(--pub-muted)] uppercase block mb-1">
                    01 // STAGE CALENDAR
                  </span>
                  <h3 className="font-display text-2xl font-bold uppercase tracking-[-0.02em] text-[var(--pub-fg)]">
                    FULL SCHEDULE.
                  </h3>
                </div>
                <button
                  onClick={() => setShowFullSchedule(false)}
                  className="w-8 h-8 rounded-none bg-[var(--pub-surface)] hover:bg-[#9333EA] text-[var(--pub-fg)] hover:text-white flex items-center justify-center transition-colors border border-[var(--pub-border)]"
                  aria-label="Close schedule"
                >
                  <FaTimes size={13} />
                </button>
              </div>
              <div>
                {events.length === 0 ? (
                  <p className="px-5 sm:px-6 py-8 text-sm text-[var(--pub-muted)]">Belum ada jadwal event.</p>
                ) : (
                  events.map((event) => (
                    <div key={event.id} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 border-b border-[var(--pub-border)] px-5 sm:px-6 py-5">
                      <span className="font-mono text-sm font-bold tracking-tight text-[var(--pub-fg)] sm:w-28 shrink-0">
                        {formatEventDate(event)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-display text-lg font-bold uppercase tracking-[-0.02em] text-[var(--pub-fg)] truncate">
                          {event.nama}
                        </h4>
                        {event.lokasi && (
                          <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[var(--pub-muted)] truncate block">
                            {event.lokasi}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => { setShowFullSchedule(false); goToShop(event.id) }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none bg-[#9333EA] hover:bg-[#7E22CE] text-white font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors self-start sm:self-auto shrink-0"
                      >
                        <span>ORDER CHEKI</span>
                        <FaArrowRight size={10} className="pub-arrow-kinetic" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default ScheduleSection
