import { useState } from 'react'
import { motion } from 'framer-motion'
import { formatInstagramUrl, formatInstagramDisplay } from '../../lib/instagramUtils'

const MemberKtpCard = ({ member, index = 0 }) => {
  const memberName = member.nama_panggung || member.name || 'MEMBER'
  const memberTagline = member.tagline || 'NOIZE RESIDENT IDOL'
  const birthDate = member.tanggal_lahir || '-'
  const hobbies = member.hobi || '-'
  const instagram = member.instagram || ''
  const igUrl = formatInstagramUrl(instagram)
  const igDisplay = formatInstagramDisplay(instagram)
  const bio = member.jikoshoukai || ''
  const [imgFailed, setImgFailed] = useState(false)
  const photo = member.image_url || ''
  const showPhoto = Boolean(photo) && !imgFailed

  // Nomor urut member: 01, 02, 03, dst
  const displayNumber = String(index + 1).padStart(2, '0')

  // Crisp dark monogram for members without a photo (readable on the light placeholder)
  const nameParts = String(memberName).trim().split(/\s+/)
  const initials = (nameParts.length >= 2
    ? `${nameParts[0][0]}${nameParts[1][0]}`
    : String(memberName).slice(0, 2)
  ).toUpperCase()

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.06 }}
      className="w-full group flex flex-col"
    >
      {/* Frameless 3:4 portrait — identical height for photos and placeholders */}
      <div className="relative w-full aspect-[3/4] rounded-none overflow-hidden bg-[#E4E4E7] mb-4">
        {showPhoto ? (
          <img
            src={photo}
            alt={memberName}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3">
            <span className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center font-display text-xl sm:text-2xl font-bold text-black/40 border border-black/10">
              {initials}
            </span>
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-black/40">
              NOIZE MEMBER
            </span>
          </div>
        )}
      </div>

      {/* Editorial Bio Underneath */}
      <div className="border-t border-black/15 pt-3 space-y-2.5 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
            {displayNumber} {memberTagline ? `/ ${memberTagline}` : ''}
          </span>
          {igUrl && (
            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#09090B] hover:text-[#9333EA] transition-colors shrink-0"
            >
              <span>{igDisplay}</span>
              <span className="pub-arrow-kinetic">↗</span>
            </a>
          )}
        </div>

        <h3 className="font-display text-2xl font-bold text-[#09090B] uppercase tracking-[-0.02em] leading-none">
          {memberName}
        </h3>

        <div className="pt-2 border-t border-black/10 space-y-1 text-xs text-zinc-700">
          <div className="flex justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-zinc-500">BIRTHDAY</span>
            <span className="font-mono font-medium text-[#09090B]">{birthDate}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="font-mono text-[10px] uppercase text-zinc-500">HOBBY</span>
            <span className="font-medium text-[#09090B] text-right truncate">{hobbies}</span>
          </div>
        </div>

        {bio && (
          <p className="text-xs text-zinc-600 italic leading-relaxed pt-1 border-t border-black/10">
            "{bio}"
          </p>
        )}
      </div>
    </motion.div>
  )
}

export default MemberKtpCard
