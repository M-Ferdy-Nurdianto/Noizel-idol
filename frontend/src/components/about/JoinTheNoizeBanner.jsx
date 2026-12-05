import { useSocialLinks } from '../../hooks/useSocialLinks'

const JoinTheNoizeBanner = ({ customText = {} }) => {
  const { getLink } = useSocialLinks()
  const socials = [
    { label: 'INSTAGRAM', href: getLink('instagram') },
    { label: 'X / TWITTER', href: getLink('twitter') },
    { label: 'YOUTUBE', href: getLink('youtube') },
    { label: 'TIKTOK', href: getLink('tiktok') },
    { label: 'DISCORD', href: getLink('discord') },
  ]

  return (
    <section
      aria-label={customText.join_title || 'Join the NOIZE'}
      className="bg-[#09090B] text-white border-b border-white/15"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-y divide-white/15">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 px-5 py-4 hover:bg-[#9333EA] transition-colors"
            >
              <div className="min-w-0">
                <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white/50 group-hover:text-white/80">
                  OFFICIAL
                </span>
                <span className="block font-display text-xs sm:text-sm font-bold uppercase tracking-[0.14em] truncate">
                  {social.label}
                </span>
              </div>
              <span className="font-display text-lg font-bold pub-arrow-kinetic">↗</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default JoinTheNoizeBanner
