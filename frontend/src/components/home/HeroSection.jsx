import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getAssetPath } from '../../lib/pathUtils'
import { Link } from 'react-router-dom'
import { DEFAULT_HERO_MEMBERS } from '../../lib/heroDefaults'

const MONTHS = {
  'Januari': 0, 'Februari': 1, 'Maret': 2, 'April': 3, 'Mei': 4, 'Juni': 5,
  'Juli': 6, 'Agustus': 7, 'September': 8, 'Oktober': 9, 'November': 10, 'Desember': 11
}

const formatEventDate = (event) => {
  if (!event) return ''
  const month = String((MONTHS[event.bulan] ?? 0) + 1).padStart(2, '0')
  const day = String(event.tanggal || 1).padStart(2, '0')
  return `${event.tahun || new Date().getFullYear()}.${month}.${day}`
}

function shuffleIndices(indices, avoidFirst) {
  const arr = [...indices];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && avoidFirst !== undefined && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

function isEligibleHeroMember(member) {
  if (!member) return false;
  const hasPhoto = Boolean(member.photo);
  const isPlaceholder = Boolean(
    member.isPlaceholder ||
    member.is_placeholder ||
    member.isRevealingSoon ||
    member.revealingSoon ||
    String(member.photo || '').includes('placeholder')
  );
  return hasPhoto && !isPlaceholder;
}

const HeroSection = ({
  members = [],
  activeMemberId,
  setActiveMemberId,
  navigate,
  heroTitle,
  heroSubtitle,
  heroTagline,
  heroTitleColor = '#FFFFFF',
  heroSubtitleColor = '#24C6F5',
  heroTaglineColor = '#94A3B8',
  events = [],
  siteConfig = null,
  isPreview = false,
  previewMode = 'desktop',
  previewHeight,
  previewWidth,
}) => {
  const getMemberStyle = (member) => {
    const posX = member.posX ?? 50
    const posY = member.posY ?? 50
    const scale = member.scale ?? 1
    const tx = member.translateX ?? 0
    const ty = member.translateY ?? 0
    const isFlipped = Boolean(member.flipX)

    return {
      objectPosition: `${posX}% ${posY}%`,
      transform: `scale(${scale}) translate(${tx}px, ${ty}px) ${isFlipped ? 'scaleX(-1)' : ''}`
    }
  }

  const getMobileMemberStyle = (member) => {
    const posX = member.mobilePosX ?? member.posX ?? 50
    const posY = member.mobilePosY ?? member.posY ?? 25
    const scale = member.mobileScale ?? member.scale ?? 1.4
    const baseTx = (posX - 50) * 3.5
    const offsetTx = member.mobileTranslateX ?? member.translateX ?? 0
    const totalTx = baseTx + offsetTx
    const offsetTy = member.mobileTranslateY ?? member.translateY ?? 0
    const isFlipped = Boolean(member.mobileFlipX ?? member.flipX)

    return {
      objectPosition: `50% ${posY}%`,
      transform: `translate(${totalTx}px, ${offsetTy}px) scale(${scale}) ${isFlipped ? 'scaleX(-1)' : ''}`,
      transformOrigin: `50% ${posY}%`
    }
  }

  const titleText = heroTitle || "NOIZE"
  const rawSubtitle = heroSubtitle || ''
  // Ignore legacy Japanese subtitle values so only clean English copy renders.
  const hasJapanese = /[\u3000-\u30ff\u3400-\u9fff]/.test(rawSubtitle)
  const subtitleText = (rawSubtitle && rawSubtitle !== 'MUSIC PROJECT' && !hasJapanese) ? rawSubtitle : "PRODUCTION"
  const taglineText = heroTagline || ""

  const handleMemberClick = (memberId) => {
    if (isPreview) {
      if (setActiveMemberId) setActiveMemberId(activeMemberId === memberId ? null : memberId)
      return
    }
    if (navigate) navigate('/members')
  }

  const showDesktop = isPreview ? previewMode === 'desktop' : true
  const showMobile = isPreview ? previewMode === 'mobile' : true

  // Fallback to default 4 members so hero always displays member photos immediately
  const displayMembers = (members && members.length > 0) ? members : DEFAULT_HERO_MEMBERS

  // Mobile vertical accordion: active column index with gentle auto-advance.
  // Only members with a real photo rotate, in a shuffled order, so the
  // accordion never marches the roster left-to-right in the same sequence.
  const eligibleIndices = useMemo(
    () => displayMembers.map((_, i) => i).filter((i) => isEligibleHeroMember(displayMembers[i])),
    [displayMembers]
  )
  const [activeMobileIndex, setActiveMobileIndex] = useState(0)
  const [autoAdvancePaused, setAutoAdvancePaused] = useState(false)
  const rotationRef = useRef(shuffleIndices(eligibleIndices))
  const activeMobileSafe = displayMembers.length
    ? activeMobileIndex % displayMembers.length
    : 0

  useEffect(() => {
    // Rebuild the shuffled queue when the roster changes, keeping the shown column out of first place.
    rotationRef.current = shuffleIndices(eligibleIndices, activeMobileSafe)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eligibleIndices])

  useEffect(() => {
    if (isPreview || autoAdvancePaused || eligibleIndices.length < 2) return
    const timer = setInterval(() => {
      setActiveMobileIndex((prev) => {
        const order = rotationRef.current
        if (!order.length) return prev
        const at = order.indexOf(prev)
        if (at === -1 || at === order.length - 1) {
          // Wrap with a fresh shuffle so the next pass avoids an immediate repeat.
          rotationRef.current = shuffleIndices(order, prev)
          return rotationRef.current[0]
        }
        return order[at + 1]
      })
    }, 4500)
    return () => clearInterval(timer)
  }, [isPreview, autoAdvancePaused, eligibleIndices])

  const activateMobileMember = (member, idx) => {
    setAutoAdvancePaused(true)
    setActiveMobileIndex(idx)
    // Continue from a fresh shuffle that avoids replaying the clicked column.
    rotationRef.current = shuffleIndices(eligibleIndices, idx)
    if (setActiveMemberId) setActiveMemberId(member.id)
  }

  // Metric strip values
  const memberCount = String(displayMembers.length).padStart(2, '0')
  const upcomingCount = String((events || []).length).padStart(2, '0')
  const rawChekiPrice = siteConfig?.harga_cheki_per_member
  const chekiNumber = Number(String(rawChekiPrice ?? '').replace(/\D/g, ''))
  const chekiStat = chekiNumber > 0 ? `${Math.round(chekiNumber / 1000)}K` : 'PO'
  const nextEvent = (events || [])[0] || null

  return (
    <>
      {/* Desktop Hero */}
      {showDesktop && (
        <section
          className={`relative w-full overflow-hidden bg-[var(--pub-bg)] ${isPreview ? 'flex' : 'h-[76vh] min-h-[540px] max-h-[780px] mt-16 hidden md:flex'}`}
          style={isPreview ? { height: previewHeight || 460 } : undefined}
        >
          {displayMembers.map((member, idx) => (
            <motion.div
              key={member.id || idx}
              initial={isPreview ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: "easeOut" }}
              className="hero-column min-w-0 flex-1 relative group cursor-pointer border-r border-[var(--pub-border)] last:border-r-0"
              onClick={() => handleMemberClick(member.id)}
            >
              <div className="absolute inset-0 overflow-hidden bg-[#0E0E13]">
                <img
                  src={member.photo || getAssetPath('/images/members/placeholder.svg')}
                  alt={member.name}
                  fetchpriority={idx < 3 ? "high" : "auto"}
                  loading="eager"
                  className={`w-full h-full object-cover ${
                    activeMemberId === member.id ? 'opacity-100 scale-[1.02]' : 'opacity-95'
                  } group-hover:opacity-100 group-hover:scale-105 ${
                    isPreview ? 'transition-none' : 'transition-all duration-700'
                  }`}
                  style={getMemberStyle(member)}
                  onError={(e) => {
                    e.target.onerror = null
                    e.target.src = getAssetPath('/images/members/placeholder.svg')
                  }}
                />
              </div>

              {/* Top-left member index + name (never collides with the bottom-right callout) */}
              <div className="absolute top-4 left-3 z-10 pointer-events-none">
                <span className="inline-block font-mono text-[9px] tracking-[0.2em] text-white/85 bg-[#070709]/55 px-1.5 py-0.5 border border-white/15">
                  0{idx + 1} / 0{displayMembers.length}
                </span>
                <p className="mt-2 font-display text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                  {member.name}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Bottom-right crisp white editorial callout */}
          {!isPreview && (
            <div className="absolute bottom-6 right-6 z-20 w-[290px] sm:w-[320px] bg-[#FFFFFF] text-[#09090B] border-l-4 border-[#9333EA] p-5 shadow-none rounded-none">
              {nextEvent ? (
                <>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#9333EA]">
                    NEXT LIVE / {formatEventDate(nextEvent)}
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold leading-none uppercase tracking-[-0.02em] text-[#09090B]">
                    {nextEvent.nama}
                  </h2>
                  {nextEvent.lokasi && (
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                      {nextEvent.lokasi}
                    </p>
                  )}
                  <a
                    href="#schedule"
                    className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#09090B] hover:text-[#9333EA] transition-colors"
                  >
                    VIEW SCHEDULE <span aria-hidden="true">→</span>
                  </a>
                </>
              ) : (
                <>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#9333EA]">
                    OFFICIAL STORE
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold leading-none uppercase tracking-[-0.02em] text-[#09090B]">
                    CHEKI &amp; MERCH
                  </h2>
                  <Link
                    to="/shop"
                    className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#09090B] hover:text-[#9333EA] transition-colors"
                  >
                    ORDER NOW <span aria-hidden="true">→</span>
                  </Link>
                </>
              )}
            </div>
          )}
          <div className="absolute bottom-0 w-full h-[1px] bg-black/15 z-30" />
        </section>
      )}

      {/* Attached giant metric & CTA strip */}
      {showDesktop && !isPreview && (
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 border-y border-[var(--pub-contrast-border)] bg-[var(--pub-contrast-bg)] text-[var(--pub-contrast-fg)] divide-x divide-[var(--pub-contrast-border)]">
          <div className="px-5 py-4 sm:py-5">
            <div className="flex items-end gap-3">
              <span className="font-display text-4xl md:text-5xl font-bold tracking-tighter leading-none">
                {memberCount}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#52525B] leading-tight pb-1">
                ACTIVE<br />MEMBERS
              </span>
            </div>
            <span className="block mt-3 h-[2px] w-8 bg-[#9333EA]/40" />
          </div>

          <a href="#schedule" className="px-5 py-4 sm:py-5 group">
            <div className="flex items-end gap-3">
              <span className="font-display text-4xl md:text-5xl font-bold tracking-tighter leading-none">
                {upcomingCount}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#52525B] leading-tight pb-1 group-hover:text-[#9333EA] transition-colors">
                UPCOMING<br />SHOWS
              </span>
            </div>
            <span className="block mt-3 h-[2px] w-8 bg-[#9333EA]/40" />
          </a>

          <div className="px-5 py-4 sm:py-5">
            <div className="flex items-end gap-3">
              <span className="font-display text-4xl md:text-5xl font-bold tracking-tighter leading-none">
                {chekiStat}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#52525B] leading-tight pb-1">
                OFFICIAL<br />CHEKI
              </span>
            </div>
            <span className="block mt-3 h-[2px] w-8 bg-[#9333EA]/40" />
          </div>

          <Link
            to="/shop"
            className="bg-[#9333EA] hover:bg-[#7E22CE] text-white px-5 py-4 sm:py-5 flex flex-col justify-center transition-colors group"
          >
            <div className="flex items-end justify-between gap-3">
              <span className="font-display text-4xl md:text-5xl font-bold tracking-tighter leading-none">
                SHOP
              </span>
              <span className="font-display text-2xl font-bold pub-arrow-kinetic">→</span>
            </div>
            <span className="mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">
              CHEKI &amp; MERCH
            </span>
          </Link>
        </div>
      )}

      {/* Mobile Hero — Interactive Vertical Accordion Columns */}
      {showMobile && (
        <section className={`relative bg-[var(--pub-bg)] text-[var(--pub-fg)] flex flex-col ${isPreview ? 'w-full' : 'md:hidden pt-16'}`}>
          <div className="px-5 py-4 bg-[var(--pub-bg)] border-b border-[var(--pub-border)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={getAssetPath('/noize-logo.png')}
                alt="NOIZE Logo"
                className={`object-contain ${isPreview ? 'w-8 h-8' : 'w-10 h-10'}`}
              />
              <div>
                {taglineText ? (
                  <p className="text-[9px] tracking-[0.25em] font-mono font-bold uppercase text-[#9333EA]">
                    {taglineText}
                  </p>
                ) : null}
                <h1 className="font-display text-2xl font-bold tracking-[0.14em] uppercase leading-none text-[var(--pub-fg)]">
                  {titleText}
                </h1>
                <p className="font-mono text-[10px] font-bold tracking-[0.3em] text-[var(--pub-muted)]">
                  {subtitleText}
                </p>
              </div>
            </div>
            {!isPreview && (
              <Link
                to="/shop"
                className="px-3 py-2 bg-[#9333EA] hover:bg-[#7E22CE] text-white font-display text-[10px] font-bold tracking-[0.14em] uppercase rounded-none transition-colors"
              >
                CHEKI →
              </Link>
            )}
          </div>

          <div className="flex flex-row w-full h-[390px] sm:h-[440px] overflow-hidden divide-x divide-[var(--pub-border)]">
            {displayMembers.map((member, idx) => {
              const isActive = idx === activeMobileSafe
              return (
                <div
                  key={member.id || idx}
                  onClick={() => activateMobileMember(member, idx)}
                  className={`relative min-w-0 overflow-hidden cursor-pointer transition-all duration-500 ease-out ${
                    isActive ? 'flex-[6]' : 'flex-1'
                  }`}
                >
                  <img
                    src={member.photo || getAssetPath('/images/members/placeholder.svg')}
                    alt={member.name}
                    fetchpriority={idx < 2 ? "high" : "auto"}
                    loading="eager"
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                      isActive ? '' : 'brightness-75'
                    }`}
                    style={{
                      objectPosition: `${member.mobilePosX ?? member.posX ?? 50}% ${member.mobilePosY ?? member.posY ?? 25}%`
                    }}
                    onError={(e) => {
                      e.target.onerror = null
                      e.target.src = getAssetPath('/images/members/placeholder.svg')
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />

                  <span className={`absolute top-3 z-20 font-mono text-[10px] font-bold tracking-widest text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                    isActive ? 'left-3' : 'left-1/2 -translate-x-1/2'
                  }`}>
                    0{idx + 1}
                  </span>

                  {isActive ? (
                    <span className="absolute bottom-3 left-3 right-2 z-20 font-display text-sm font-bold uppercase tracking-[0.14em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] truncate">
                      {member.name}
                    </span>
                  ) : (
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 [writing-mode:vertical-rl] rotate-180 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-white/90 whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                      {member.name}
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          {!isPreview && (
            <div className="grid grid-cols-2 border-t border-[var(--pub-border)]">
              <a href="#schedule" className="px-4 py-3 border-r border-[var(--pub-border)] flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--pub-muted)]">LIVE SCHEDULE</span>
                <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[var(--pub-fg)]">NEXT SHOWS →</span>
              </a>
              <Link to="/shop" className="px-4 py-3 bg-[#9333EA] text-white flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/80">OFFICIAL SHOP</span>
                <span className="font-display text-[11px] font-bold uppercase tracking-wider">CHEKI →</span>
              </Link>
            </div>
          )}
        </section>
      )}
    </>
  )
}

export default HeroSection
