import { useState, useMemo } from 'react'
import { FaPlus, FaMinus } from 'react-icons/fa'
import { useFlyToCart } from '../../context/FlyToCartContext'
import { getChekiUnitPrice, getChekiOtsPrice } from '../../lib/chekiPricing'
import SectionBackdrop from '../ui/SectionBackdrop'

const getInitials = (name) => {
  if (!name) return 'NZ'
  const trimmed = name.trim().toUpperCase()
  const parts = trimmed.split(/\s+/)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`
  return trimmed.slice(0, 2)
}

const ChekiCard = ({
  index = 0,
  name,
  imageUrl,
  price,
  otsPrice,
  inCartQty = 0,
  accentColor = '#9333EA',
  isAttending = true,
  onAdd,
  onUpdateQty
}) => {
  const [imgFailed, setImgFailed] = useState(false)
  const initials = getInitials(name)
  const hasValidImage = Boolean(imageUrl && !imageUrl.includes('placeholder.svg') && !imgFailed)
  const displayNumber = String(index + 1).padStart(2, '0')

  return (
    <div className="group border-r border-b border-black/15 bg-white p-4 sm:p-5 flex flex-col justify-between transition-colors hover:bg-[#FAFAFA]">
      <div>
        {/* Tiny index + sharp status pill */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[10px] font-bold text-black/40 tracking-wider">{displayNumber}</span>
          {isAttending ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-black/60">
              <span className="w-1.5 h-1.5 rounded-none bg-[#16A34A]" />
              Attending
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-black/35">
              <span className="w-1.5 h-1.5 rounded-none bg-black/25" />
              Not Attending
            </span>
          )}
        </div>

        {/* Photo 3:4 — identical frame for photos and placeholders */}
        <div className={`relative w-full aspect-[3/4] rounded-none overflow-hidden mb-3 ${
          hasValidImage ? 'bg-[#E4E4E7]' : 'bg-[#F4F4F5] border border-black/10'
        }`}>
          {inCartQty > 0 && (
            <span className="absolute top-2 right-2 z-10 min-w-[20px] h-5 px-1 rounded-none bg-[#9333EA] text-white text-[10px] font-mono font-bold flex items-center justify-center">
              {inCartQty}
            </span>
          )}
          {hasValidImage ? (
            <img
              src={imageUrl}
              alt={name}
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover object-top transition-transform duration-500 ease-out ${
                isAttending ? 'group-hover:scale-105' : 'opacity-40 grayscale'
              }`}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2">
              <span className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center font-display text-base sm:text-lg font-bold text-black/40 border border-black/10">
                {initials}
              </span>
              {!isAttending && (
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/35">
                  Not Attending
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bold uppercase name */}
        <h4 className={`text-base sm:text-[17px] font-bold uppercase tracking-tight truncate leading-snug transition-colors ${
          isAttending ? 'text-[#09090B] group-hover:text-[#9333EA]' : 'text-black/50'
        }`}>
          {name}
        </h4>

        {/* 2-column hairline PO / OTS price row */}
        <div className={`mt-2 mb-3 grid grid-cols-2 border-t border-black/10 ${!isAttending ? 'opacity-40' : ''}`}>
          <div className="py-2 pr-3 border-r border-black/10">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/40 block leading-none">
              PO
            </span>
            <span
              className="font-mono text-[13px] sm:text-sm font-bold leading-tight block mt-1"
              style={{ color: isAttending ? accentColor : '#71717a' }}
            >
              IDR {Number(price).toLocaleString('id-ID')}
            </span>
          </div>
          <div className="py-2 pl-3">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/40 block leading-none">
              OTS
            </span>
            <span className="font-mono text-[13px] sm:text-sm font-semibold text-[#09090B]/70 leading-tight block mt-1">
              {otsPrice ? `IDR ${Number(otsPrice).toLocaleString('id-ID')}` : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Full-width sharp action bar */}
      <div>
        {!isAttending ? (
          <button
            type="button"
            disabled
            className="w-full h-10 rounded-none bg-black/5 border border-black/10 text-black/40 flex items-center justify-center font-mono font-bold text-[10px] uppercase tracking-[0.16em] cursor-not-allowed select-none"
          >
            Not Attending
          </button>
        ) : inCartQty > 0 ? (
          <div className="w-full h-10 rounded-none bg-[#FFFFFF] border border-black/20 flex items-center justify-between p-0.5">
            <button
              type="button"
              onClick={() => onUpdateQty(-1)}
              className="w-9 h-full flex items-center justify-center rounded-none hover:bg-black/5 text-black/50 hover:text-[#09090B] transition-colors cursor-pointer"
              title="Kurangi"
            >
              <FaMinus className="text-[9px]" />
            </button>
            <span className="text-sm font-bold text-[#09090B] font-mono px-2">
              {inCartQty}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQty(1)}
              className="w-9 h-full flex items-center justify-center rounded-none hover:bg-black/5 hover:text-[#09090B] transition-colors cursor-pointer"
              style={accentColor ? { color: accentColor } : {}}
              title="Tambah"
            >
              <FaPlus className="text-[9px]" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            aria-label={`Tambah Cheki ${name}`}
            onClick={onAdd}
            className="w-full h-10 rounded-none bg-[#09090B] hover:bg-[#9333EA] text-white flex items-center justify-center gap-1.5 font-mono font-bold text-[11px] uppercase tracking-[0.14em] transition-colors active:scale-[0.98] cursor-pointer"
          >
            <FaPlus className="text-[10px]" />
            <span>Tambah</span>
          </button>
        )}
      </div>
    </div>
  )
}

const GroupChekiHorizontalCard = ({
  name = 'Group Cheki',
  imageUrl,
  price,
  otsPrice,
  inCartQty = 0,
  accentColor = '#9333EA',
  onAdd,
  onUpdateQty
}) => {
  const [imgFailed, setImgFailed] = useState(false)
  const hasValidImage = Boolean(imageUrl && !imageUrl.includes('placeholder.svg') && !imgFailed)

  return (
    <div className="w-full group relative bg-[#09090B] text-white rounded-none overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
      {/* Kiri: Foto grup */}
      <div className="lg:col-span-6 relative w-full aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-[#13121D] overflow-hidden">
        {hasValidImage ? (
          <img
            src={imageUrl}
            alt={name}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <div
              className="w-16 h-16 rounded-none flex items-center justify-center text-lg font-bold"
              style={{
                backgroundColor: `${accentColor}22`,
                border: `1px solid ${accentColor}66`,
                color: accentColor
              }}
            >
              NZ
            </div>
          </div>
        )}
      </div>

      {/* Kanan: Konten */}
      <div className="lg:col-span-6 p-6 sm:p-8 lg:p-12 flex flex-col justify-center gap-6">
        <div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider bg-[#9333EA] text-white mb-3">
            ALL MEMBER
          </span>

          <h4 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-[-0.02em] leading-tight">
            {name}<span className="text-[#9333EA]">.</span>
          </h4>

          <p className="text-sm text-white/70 mt-2 leading-relaxed">
            Tiket Cheki eksklusif bersama seluruh member NOIZE dalam satu sesi. Abadikan momen spesial bareng semua member!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-white/20 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/60 leading-none">
              PO
            </span>
            <span className="text-base sm:text-lg font-bold leading-none tracking-tight font-mono text-[#9333EA]">
              IDR {Number(price).toLocaleString('id-ID')}
            </span>
          </div>

          {otsPrice && (
            <>
              <span className="hidden sm:block w-px h-4 bg-white/20" />
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-white/60 leading-none">
                  OTS
                </span>
                <span className="text-sm sm:text-base font-semibold text-white/70 leading-none tracking-tight font-mono">
                  IDR {Number(otsPrice).toLocaleString('id-ID')}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="w-full">
          {inCartQty > 0 ? (
            <div className="w-full h-11 rounded-none bg-transparent border border-white/30 flex items-center justify-between p-0.5">
              <button
                type="button"
                onClick={() => onUpdateQty(-1)}
                className="w-11 h-full flex items-center justify-center rounded-none hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
                title="Kurangi"
              >
                <FaMinus className="text-[10px]" />
              </button>
              <span className="text-sm font-bold text-white font-mono px-3">
                {inCartQty}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQty(1)}
                className="w-11 h-full flex items-center justify-center rounded-none hover:bg-white/10 text-[#9333EA] hover:text-white transition-colors cursor-pointer"
                title="Tambah"
              >
                <FaPlus className="text-[10px]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Tambah ${name}`}
              onClick={onAdd}
              className="w-full h-11 rounded-none bg-[#9333EA] hover:bg-[#7E22CE] text-white flex items-center justify-center gap-2 font-mono font-bold text-[11px] uppercase tracking-[0.16em] transition-colors active:scale-[0.98] cursor-pointer"
            >
              <FaPlus className="text-[10px]" />
              <span>Tambah Group Cheki</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const ChekiSection = ({
  loading = false,
  events = [],
  selectedEventId = '',
  onSelectEvent = () => {},
  members = [],
  groupMember = null,
  config = {},
  cart = [],
  addToCart,
  updateQuantity,
  getMemberImage,
  getAssetPath
}) => {
  const { triggerFly } = useFlyToCart()

  // Event terpilih (default: event terdekat — events sudah terurut dari ShopPage)
  const currentEvent = useMemo(() => {
    if (selectedEventId) {
      const found = events.find(e => String(e.id) === String(selectedEventId))
      if (found) return found
    }
    return events[0] || null
  }, [selectedEventId, events])

  // Set member ID yang hadir pada lineup event aktif (jika lineup dikonfigurasi)
  const attendingMemberIds = useMemo(() => {
    if (!currentEvent) return null

    const rawLineup = currentEvent.event_lineup || currentEvent.lineup || currentEvent.lineup_member_ids
    if (Array.isArray(rawLineup) && rawLineup.length > 0) {
      return new Set(
        rawLineup.map(item => {
          if (!item) return null
          if (typeof item === 'string') return item.toLowerCase()
          return (item.member_id || item.id || item.members?.id || item.members?.member_id || '').toLowerCase()
        }).filter(Boolean)
      )
    }

    if (Array.isArray(rawLineup) && rawLineup.length === 0) {
      return new Set()
    }

    return null // Lineup tidak dibatasi / semua hadir
  }, [currentEvent])

  if (loading && events.length === 0) {
    return (
      <div className="w-screen relative left-1/2 -translate-x-1/2 bg-[#F4F4F5] border-y border-black/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-t border-l border-black/15">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="border-r border-b border-black/15 bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div aria-hidden="true" className="pub-skel-contrast w-5 h-2.5" />
                  <div aria-hidden="true" className="pub-skel-contrast w-14 h-2.5" />
                </div>
                <div aria-hidden="true" className="pub-skel-contrast w-full aspect-[3/4] mb-3" />
                <div aria-hidden="true" className="pub-skel-contrast w-3/4 h-4 mb-2" />
                <div className="border-t border-black/10 pt-2 mb-3 flex items-center justify-between gap-2">
                  <div aria-hidden="true" className="pub-skel-contrast w-10 h-2.5" />
                  <div aria-hidden="true" className="pub-skel-contrast w-16 h-3" />
                </div>
                <div aria-hidden="true" className="pub-skel-contrast w-full h-10" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // Jika tidak ada event
  if (events.length === 0) {
    return (
      <div className="w-full py-16 text-center text-black/50 font-mono uppercase tracking-wider text-sm">
        Belum ada event cheki.
      </div>
    )
  }

  // Cek apakah event ini Spesial
  const isSpecial = Boolean(
    currentEvent && (currentEvent.is_special || currentEvent.type === 'special' || currentEvent.theme_name || currentEvent.theme_color)
  )
  const themeColor = isSpecial && currentEvent.theme_color ? currentEvent.theme_color : '#9333EA'

  // Hitung harga PO & OTS per member dan group
  const memberPrice = getChekiUnitPrice(currentEvent, 'member', 'po', config)
  const memberOtsPrice = getChekiOtsPrice(currentEvent, 'member', config)

  const groupPrice = getChekiUnitPrice(currentEvent, 'group', 'po', config)
  const groupOtsPrice = getChekiOtsPrice(currentEvent, 'group', config)

  return (
    <div className="w-screen relative left-1/2 -translate-x-1/2 overflow-x-clip">
      <div className="relative overflow-x-clip bg-[#F4F4F5] text-[#09090B] border-y border-black/15">
        <SectionBackdrop variant="blueprint-arcs" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
      {/* GRID KARTU MEMBER — lookbook architectural grid */}
      {members.length === 0 ? (
        <div className="w-full py-12 text-center text-black/50 font-mono uppercase tracking-wider text-sm bg-white border border-black/15 rounded-none">
          Belum ada member tersedia.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-t border-l border-black/15">
          {members.map((member, idx) => {
            const imgUrl = getMemberImage(member)
            const isAttending = attendingMemberIds
              ? (
                  Boolean(member.id && attendingMemberIds.has(String(member.id).toLowerCase())) ||
                  Boolean(member.member_id && attendingMemberIds.has(String(member.member_id).toLowerCase()))
                )
              : true

            const inCartItem = cart?.find(
              (item) => String(item.event_id) === String(currentEvent?.id) && (item.member_id === member.id || item.member_id === member.member_id)
            )
            const inCartQty = inCartItem?.quantity || 0

            return (
              <ChekiCard
                key={`${currentEvent?.id}_${member.id}`}
                index={idx}
                name={member.nama_panggung}
                imageUrl={imgUrl}
                price={memberPrice}
                otsPrice={memberOtsPrice}
                inCartQty={inCartQty}
                accentColor={themeColor}
                isAttending={isAttending}
                onAdd={(e) => {
                  if (!isAttending) return
                  if (triggerFly && imgUrl) {
                    const rect = e?.currentTarget?.getBoundingClientRect?.()
                    if (rect) triggerFly({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, imgUrl)
                  }
                  addToCart('member', member, currentEvent, getMemberImage)
                }}
                onUpdateQty={(delta) => {
                  if (!isAttending && delta > 0) return
                  if (inCartItem && updateQuantity) {
                    updateQuantity(inCartItem.id, delta)
                  }
                }}
              />
            )
          })}
        </div>
      )}
        </div>
      </div>

      {/* GROUP CHEKI */}
      {(() => {
        if (!currentEvent || groupMember?.hadir === false) return null
        const inCartGroup = cart?.find(
          (item) => String(item.event_id) === String(currentEvent?.id) && item.type === 'group'
        )
        const grpQty = inCartGroup?.quantity || 0
        const grpImg = groupMember?.image_url
          ? (groupMember.image_url.startsWith('http') ? groupMember.image_url : getAssetPath(groupMember.image_url))
          : getAssetPath('/images/members/group.webp')

        return (
          <div className="relative overflow-x-clip bg-[#09090B] text-white border-b border-white/15">
            <SectionBackdrop variant="waveform" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-10">
              <GroupChekiHorizontalCard
              key={`${currentEvent.id}_group`}
              name="Group Cheki"
              imageUrl={grpImg}
              price={groupPrice}
              otsPrice={groupOtsPrice}
              inCartQty={grpQty}
              accentColor={themeColor}
              onAdd={(e) => {
                if (triggerFly && grpImg) {
                  const rect = e?.currentTarget?.getBoundingClientRect?.()
                  if (rect) triggerFly({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, grpImg)
                }
                addToCart('group', groupMember, currentEvent, getMemberImage)
              }}
              onUpdateQty={(delta) => {
                if (inCartGroup && updateQuantity) {
                  updateQuantity(inCartGroup.id, delta)
                }
              }}
            />
            </div>
          </div>
        )
      })()}
    </div>
  )
}

export default ChekiSection
