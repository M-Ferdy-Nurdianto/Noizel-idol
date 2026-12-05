import { useState } from 'react'
import {
  FaWhatsapp,
  FaEnvelope,
  FaCopy,
  FaCheck,
  FaExternalLinkAlt,
  FaInstagram
} from 'react-icons/fa'
import { useSocialLinks } from '../../hooks/useSocialLinks'
import SectionBackdrop from '../ui/SectionBackdrop'

const CONTACT_ROW_CLASS =
  'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-6 border-b border-[var(--pub-border)]';

const CONTACT_INFO_CLASS =
  'flex items-center gap-4 min-w-0 flex-1';

const CONTACT_VALUE_CLASS =
  'font-mono text-sm sm:text-base font-bold text-[var(--pub-fg)] break-all sm:truncate';

const CONTACT_ACTIONS_CLASS =
  'flex items-center gap-2.5 sm:justify-end shrink-0 w-full sm:w-auto';

const COPY_BTN_CLASS =
  'h-10 flex-1 sm:flex-none sm:w-[96px] inline-flex items-center justify-center gap-2 px-3 rounded-none border border-[var(--pub-border)] bg-[var(--pub-bg)] text-[var(--pub-fg)] hover:border-[var(--pub-fg)] text-[11px] font-mono font-bold tracking-widest uppercase whitespace-nowrap transition-colors cursor-pointer';

const PRIMARY_CTA_CLASS =
  'h-10 flex-1 sm:flex-none sm:w-[164px] inline-flex items-center justify-center gap-2 px-4 rounded-none bg-[#9333EA] hover:bg-[#7E22CE] text-white text-[11px] font-mono font-bold tracking-widest uppercase whitespace-nowrap transition-colors';

const ManagerContactSection = ({ customText = {} }) => {
  const { links } = useSocialLinks()
  const [copiedField, setCopiedField] = useState(null)

  const cpBadge = customText.cp_badge?.trim() || 'MANAGEMENT & BOOKING'
  const cpTitle = customText.cp_title?.trim() || 'OFFICIAL CONTACT PERSON'
  const cpSubtitle = customText.cp_subtitle?.trim() || 'Hubungi manajemen resmi NOIZE untuk jadwal panggung, kolaborasi event, sponsorship, atau urusan kerja sama lainnya.'
  const managerName = customText.cp_manager_name?.trim() || 'NOIZE Official Management'
  const noteText = customText.cp_note?.trim() || 'Kontak untuk penawaran live stage, sponsorship, dan kerja sama.'

  // WhatsApp check & sanitization
  const whatsappNumber = typeof customText.cp_whatsapp === 'string' ? customText.cp_whatsapp.trim() : ''
  const cleanDigits = whatsappNumber.replace(/\D/g, '')
  const hasWhatsApp = Boolean(whatsappNumber && cleanDigits.length >= 7 && whatsappNumber !== '-')

  const getWhatsAppLink = (rawNumber) => {
    let clean = String(rawNumber || '').replace(/\D/g, '')
    if (clean.startsWith('0')) {
      clean = '62' + clean.slice(1)
    }
    return `https://wa.me/${clean}`
  }

  // Email check
  const emailAddress = typeof customText.cp_email === 'string' ? customText.cp_email.trim() : ''
  const hasEmail = Boolean(emailAddress && emailAddress.includes('@') && emailAddress !== '-')

  // Instagram check (prioritas customText.cp_instagram, fallback links.instagram)
  const rawInstagram = (customText.cp_instagram || links?.instagram || '').trim()
  const hasInstagram = Boolean(rawInstagram && rawInstagram !== '#' && rawInstagram !== '-')

  const getInstagramLink = (raw) => {
    if (!raw) return ''
    const clean = raw.trim()
    if (/^https?:\/\//i.test(clean)) return clean
    const handle = clean.replace(/^@/, '')
    return `https://www.instagram.com/${handle}/`
  }

  const handleCopy = (text, fieldName) => {
    if (!text) return
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(fieldName)
      setTimeout(() => setCopiedField(null), 2000)
    }).catch(() => {})
  }

  // Sembunyikan seluruh card jika semua kontak kosong
  if (!hasWhatsApp && !hasEmail && !hasInstagram) {
    return null
  }

  return (
    <section className="py-20 md:py-28 bg-[var(--pub-bg)] text-[var(--pub-fg)] relative z-20 overflow-x-clip border-t border-[var(--pub-border)]">
      <SectionBackdrop variant="signal-trace" />
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        {/* Borderless architectural 12-col grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 border-t border-[var(--pub-border)] pt-12">
          {/* Left 5 cols — heading + booking note */}
          <div className="lg:col-span-5">
            {cpBadge && (
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[var(--pub-muted)] block mb-3 uppercase">
                {cpBadge}
              </span>
            )}
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] uppercase leading-[0.95]">
              {cpTitle}<span className="text-[#9333EA]">.</span>
            </h2>
            <p className="text-sm text-[var(--pub-muted)] leading-relaxed mt-5 max-w-md">
              {noteText || cpSubtitle}
            </p>
            <p className="text-[11px] font-mono font-bold text-[var(--pub-fg)] uppercase tracking-[0.16em] mt-5">
              {managerName}
            </p>
          </div>

          {/* Right 7 cols — full-width hairline contact rows */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="border-t border-[var(--pub-border)]">
              {/* ROW 1: WHATSAPP */}
              {hasWhatsApp && (
                <div className={CONTACT_ROW_CLASS}>
                  <div className={CONTACT_INFO_CLASS}>
                    <FaWhatsapp className="text-[#25D366] text-xl shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--pub-muted)] mb-1">
                        WHATSAPP
                      </p>
                      <p className={CONTACT_VALUE_CLASS}>
                        {whatsappNumber}
                      </p>
                    </div>
                  </div>

                  <div className={CONTACT_ACTIONS_CLASS}>
                    <button
                      type="button"
                      onClick={() => handleCopy(whatsappNumber, 'wa')}
                      title="Copy WhatsApp Number"
                      className={COPY_BTN_CLASS}
                    >
                      {copiedField === 'wa' ? <FaCheck className="text-[#25D366]" /> : <FaCopy />}
                      <span>{copiedField === 'wa' ? 'COPIED' : 'COPY'}</span>
                    </button>
                    <a
                      href={getWhatsAppLink(whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={PRIMARY_CTA_CLASS}
                    >
                      <span>CHAT WA</span>
                      <FaExternalLinkAlt size={10} />
                    </a>
                  </div>
                </div>
              )}

              {/* ROW 2: EMAIL */}
              {hasEmail && (
                <div className={CONTACT_ROW_CLASS}>
                  <div className={CONTACT_INFO_CLASS}>
                    <FaEnvelope className="text-[#9333EA] text-xl shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--pub-muted)] mb-1">
                        EMAIL
                      </p>
                      <p className={CONTACT_VALUE_CLASS}>
                        {emailAddress}
                      </p>
                    </div>
                  </div>

                  <div className={CONTACT_ACTIONS_CLASS}>
                    <button
                      type="button"
                      onClick={() => handleCopy(emailAddress, 'email')}
                      title="Copy Email Address"
                      className={COPY_BTN_CLASS}
                    >
                      {copiedField === 'email' ? <FaCheck className="text-[#9333EA]" /> : <FaCopy />}
                      <span>{copiedField === 'email' ? 'COPIED' : 'COPY'}</span>
                    </button>
                    <a
                      href={`mailto:${emailAddress}?subject=${encodeURIComponent('Booking & Inquiry NOIZE')}`}
                      className={PRIMARY_CTA_CLASS}
                    >
                      <span>SEND EMAIL</span>
                      <FaExternalLinkAlt size={10} />
                    </a>
                  </div>
                </div>
              )}

              {/* ROW 3: INSTAGRAM */}
              {hasInstagram && (
                <div className={CONTACT_ROW_CLASS}>
                  <div className={CONTACT_INFO_CLASS}>
                    <FaInstagram className="text-[#E1306C] text-xl shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--pub-muted)] mb-1">
                        INSTAGRAM
                      </p>
                      <p className={CONTACT_VALUE_CLASS}>
                        {rawInstagram}
                      </p>
                    </div>
                  </div>

                  <div className={CONTACT_ACTIONS_CLASS}>
                    <a
                      href={getInstagramLink(rawInstagram)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={PRIMARY_CTA_CLASS}
                    >
                      <span>DM INSTAGRAM</span>
                      <FaExternalLinkAlt size={10} />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ManagerContactSection
