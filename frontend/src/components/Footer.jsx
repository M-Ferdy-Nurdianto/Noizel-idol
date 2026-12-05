import { Link } from 'react-router-dom'
import { FaInstagram, FaTwitter, FaYoutube, FaMapMarkerAlt, FaEnvelope, FaTiktok, FaDiscord } from 'react-icons/fa'
import { getAssetPath } from '../lib/pathUtils'
import { useFooterSettings } from '../hooks/useFooterSettings'
import { useSocialLinks } from '../hooks/useSocialLinks'
import SectionBackdrop from './ui/SectionBackdrop'

const Footer = () => {
  const { footerSettings } = useFooterSettings()
  const { links: socialData } = useSocialLinks()

  const formatHref = (url) => {
    if (!url || typeof url !== 'string') return null
    const clean = url.trim()
    if (!clean || clean === '#') return null
    return /^https?:\/\//i.test(clean) ? clean : `https://${clean}`
  }

  const socialLinks = [
    { icon: <FaInstagram />, href: formatHref(socialData?.instagram), title: 'Instagram' },
    { icon: <FaTwitter />, href: formatHref(socialData?.twitter), title: 'Twitter / X' },
    { icon: <FaYoutube />, href: formatHref(socialData?.youtube), title: 'YouTube' },
    { icon: <FaTiktok />, href: formatHref(socialData?.tiktok), title: 'TikTok' },
    { icon: <FaDiscord />, href: formatHref(socialData?.discord), title: 'Discord' },
  ].filter(s => Boolean(s.href))

  const hasContactInfo = Boolean(
    (footerSettings.location && footerSettings.location.trim()) ||
    (footerSettings.email && footerSettings.email.trim()) ||
    socialLinks.length > 0
  )

  const smallText = typeof footerSettings.small_text === 'string' ? footerSettings.small_text.trim() : ''
  const cleanSmallText = smallText && !/[\u3000-\u30ff\u3400-\u9fff]/.test(smallText) ? smallText : ''

  return (
    <footer className="relative overflow-x-clip bg-[#050507] text-white py-12 sm:py-16 px-4 border-t border-white/15 font-sans">
      <SectionBackdrop variant="signal-trace" stroke="rgba(255,255,255,0.28)" />
      <div className="container mx-auto max-w-7xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 lg:gap-20">

          {/* COL 1: IDENTITY */}
          <div className="space-y-4 md:space-y-5">
            <div className="flex items-center gap-3">
              <img src={getAssetPath('/noize-logo.png')} alt="Noize Logo" className="w-8 h-8 object-contain" />
              <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.03em] uppercase text-white leading-none">
                NOIZE
              </h3>
            </div>
            {footerSettings.description && footerSettings.description.trim() && (
              <p className="text-slate-400 text-sm font-normal leading-relaxed max-w-md">
                {footerSettings.description}
              </p>
            )}
            {cleanSmallText && (
              <p className="text-[#9333EA] font-bold text-xs tracking-widest uppercase font-mono">
                {cleanSmallText}
              </p>
            )}
          </div>

          {/* COL 2: QUICK LINKS */}
          <div className="space-y-4 md:space-y-5">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-[0.14em]">
              NAVIGATION
            </h4>
            <ul className="flex flex-col gap-2.5 border-l border-white/15 pl-4">
              {[
                { name: 'HOME', href: '/' },
                { name: 'ABOUT', href: '/story' },
                { name: 'SHOP & CHEKI', href: '/shop' }
              ].map(link => (
                <li key={link.name}>
                  <Link to={link.href} className="text-slate-400 hover:text-white text-xs font-mono tracking-wider transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COL 3: GET IN TOUCH */}
          {hasContactInfo && (
            <div className="space-y-4 md:space-y-5">
              <h4 className="font-display text-sm font-bold text-white uppercase tracking-[0.14em]">
                CONNECT WITH US
              </h4>
              <div className="space-y-3">
                {footerSettings.location && footerSettings.location.trim() && (
                  <div className="flex items-start gap-3 text-slate-400 text-sm">
                    <div className="mt-1 text-slate-400 shrink-0"><FaMapMarkerAlt /></div>
                    <span>{footerSettings.location}</span>
                  </div>
                )}
                {footerSettings.email && footerSettings.email.trim() && (
                  <div className="flex items-center gap-3 text-slate-400 text-sm">
                    <div className="text-slate-400 shrink-0"><FaEnvelope /></div>
                    <a href={`mailto:${footerSettings.email}`} className="hover:text-white transition-colors truncate font-mono text-xs">
                      {footerSettings.email}
                    </a>
                  </div>
                )}
              </div>

              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socialLinks.map((social, idx) => (
                    <a
                      key={idx}
                      href={social.href}
                      title={social.title}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 rounded-none bg-[#09090B] border border-white/15 flex items-center justify-center text-slate-400 hover:bg-[#9333EA] hover:border-[#9333EA] hover:text-white transition-all duration-200"
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        <div className="mt-12 pt-8 border-t border-white/15 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-medium font-mono">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <p>{footerSettings.copyright || '© 2026 NOIZE. ALL RIGHTS RESERVED.'}</p>
            <span className="hidden sm:inline text-zinc-700">•</span>
            <a
              href="https://instagram.com/ikifer"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-zinc-600 hover:text-slate-300 transition-colors tracking-wider"
              title="Website Creator"
            >
              site by <span className="underline decoration-zinc-800 underline-offset-2">@ikifer</span>
            </a>
          </div>
          <div className="flex gap-6">
            <Link to="/admin/login" className="hover:text-white transition-colors">ADMIN</Link>
            <a href="/#faq" className="hover:text-white transition-colors">FAQ</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
