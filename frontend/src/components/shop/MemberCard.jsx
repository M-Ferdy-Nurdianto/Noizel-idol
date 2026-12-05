import { useState } from 'react'
import { motion } from 'framer-motion'
import { FaPlus, FaLock } from 'react-icons/fa'
import { formatMemberName } from '../../lib/memberUtils'

const MemberCard = ({
  member,
  idx = 0,
  addToCart,
  getMemberImage,
  hargaMember = 25000,
  inLineup = true
}) => {
  const [imgFailed, setImgFailed] = useState(false)
  const photoUrl = getMemberImage(member)
  const showPhoto = Boolean(photoUrl) && !photoUrl.includes('placeholder.svg') && !imgFailed
  const initials = String(member?.nama_panggung || 'NOIZE').trim().slice(0, 2).toUpperCase()
  const displayNumber = String(idx + 1).padStart(2, '0')

  const handleAdd = (e) => {
    if (!inLineup) return
    const rect = e.currentTarget.getBoundingClientRect()
    addToCart('member', member, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(idx * 0.05, 0.3) }}
      className={`group border-r border-b border-black/15 p-4 sm:p-5 flex flex-col justify-between transition-colors ${
        inLineup ? 'bg-white hover:bg-[#FAFAFA]' : 'bg-[#FAFAFA] opacity-70'
      }`}
    >
      <div>
        {/* Tiny index + sharp status pill */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[10px] font-bold text-black/40 tracking-wider">{displayNumber}</span>
          {inLineup ? (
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
          showPhoto ? 'bg-[#E4E4E7]' : 'bg-[#F4F4F5] border border-black/10'
        }`}>
          {showPhoto ? (
            <img
              src={photoUrl}
              alt={member.nama_panggung}
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover object-top transition-transform duration-500 ease-out ${
                inLineup ? 'group-hover:scale-105' : 'opacity-40 grayscale'
              }`}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2">
              <span className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center font-display text-base sm:text-lg font-bold text-black/40 border border-black/10">
                {initials}
              </span>
              {!inLineup && (
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/35">
                  Not Attending
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bold uppercase name */}
        <h4 className={`text-base sm:text-[17px] font-bold uppercase tracking-tight truncate leading-snug transition-colors ${
          inLineup ? 'text-[#09090B] group-hover:text-[#9333EA]' : 'text-black/50'
        }`}>
          {member.is_secret ? 'Secret Member' : formatMemberName(member.nama_panggung)}
        </h4>

        {/* Hairline price row */}
        <div className="mt-2 mb-3 border-t border-black/10 pt-2 flex items-center justify-between gap-2">
          <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/40">Price</span>
          <span className="font-mono text-[13px] sm:text-sm font-bold text-[#09090B]">
            IDR {Number(hargaMember).toLocaleString('id-ID')}
          </span>
        </div>
      </div>

      {/* Full-width sharp action bar */}
      <div>
        <button
          type="button"
          disabled={!inLineup}
          onClick={handleAdd}
          className={`w-full h-10 rounded-none flex items-center justify-center gap-1.5 font-mono font-bold text-[11px] uppercase tracking-[0.14em] transition-colors ${
            inLineup
              ? 'bg-[#09090B] hover:bg-[#9333EA] text-white active:scale-[0.98] cursor-pointer'
              : 'bg-black/5 border border-black/10 text-black/40 cursor-not-allowed'
          }`}
        >
          {inLineup ? (
            <>
              <FaPlus className="text-[10px]" />
              <span>Tambah</span>
            </>
          ) : (
            <>
              <FaLock className="text-[10px]" />
              <span>Not Attending</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  )
}

export default MemberCard
