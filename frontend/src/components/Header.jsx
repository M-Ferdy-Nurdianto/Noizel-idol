import { Link, useLocation } from 'react-router-dom'
import { FaShoppingBag, FaSun, FaMoon } from 'react-icons/fa'
import { HiHome, HiUserGroup, HiBuildingStorefront } from 'react-icons/hi2'
import { motion } from 'framer-motion'
import { getAssetPath } from '../lib/pathUtils'
import { useTheme } from '../context/ThemeContext'

const Header = ({ cartCount = 0, onCartClick }) => {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  const navLinks = [
    { name: 'HOME', href: '/', icon: HiHome },
    { name: 'ABOUT', href: '/story', icon: HiUserGroup },
    { name: 'SHOP', href: '/shop', icon: HiBuildingStorefront },
  ]

  const isActive = (href) => {
    const [path] = href.split('#')
    if (href === '/') return location.pathname === '/'
    if (path === '/') return location.pathname === '/' && (location.hash === href.split('#')[1] || !href.includes('#'))
    return location.pathname.startsWith(path)
  }

  return (
    <>
      {/* Segmented numbered architectural bar */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[var(--pub-bg)] text-[var(--pub-fg)] border-b border-[var(--pub-border)]">
        <div className="h-full flex items-stretch md:divide-x md:divide-[var(--pub-border)]">

          {/* Cell 1: Brand */}
          <Link to="/" className="px-4 sm:px-6 flex items-center gap-3 shrink-0 select-none group">
            <img
              src={getAssetPath('/noize-logo.png')}
              alt="Noize Logo"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain transition-transform group-hover:scale-105"
            />
            <span className="font-display text-lg sm:text-xl font-bold tracking-[-0.03em] uppercase text-[var(--pub-fg)]">
              NOIZE
            </span>
          </Link>

          {/* Cell 2: Subtitle / status */}
          <div className="hidden lg:flex flex-col justify-center px-6 shrink-0">
            <span className="font-mono text-[9px] font-bold tracking-[0.22em] uppercase text-[var(--pub-muted)]">
              OFFICIAL PORTAL
            </span>
            <span className="mt-1 flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--pub-fg)]">
              <span className="h-px w-3 bg-[#9333EA]" />
              NOIZE PRODUCTION
            </span>
          </div>

          {/* Mobile spacer */}
          <div className="flex-1 md:hidden" />

          {/* Cells 3-5: Numbered navigation */}
          <nav className="hidden md:flex flex-1 items-stretch">
            {navLinks.map((link, idx) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  className="relative flex-1 flex flex-col items-center justify-center gap-0.5 px-2 select-none group"
                >
                  <span className={`font-mono text-[9px] font-bold tracking-[0.2em] ${active ? 'text-[#9333EA]' : 'text-[var(--pub-muted)]'}`}>
                    0{idx + 1}
                  </span>
                  <span className={`font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                    active ? 'text-[var(--pub-fg)]' : 'text-[var(--pub-muted)] group-hover:text-[var(--pub-fg)]'
                  }`}>
                    {link.name}
                  </span>
                  {active && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9333EA]" />}
                </Link>
              )
            })}
          </nav>

          {/* Cell 6: Cart */}
          <button
            onClick={onCartClick}
            aria-label="Shopping Cart"
            className="flex items-center justify-center gap-2 px-3 sm:px-4 md:w-24 shrink-0 text-[var(--pub-fg)] hover:text-[#9333EA] transition-colors select-none group"
          >
            <span className="relative flex items-center">
              <FaShoppingBag className="text-sm transition-transform group-hover:scale-110" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2.5 min-w-[15px] h-[15px] px-1 bg-[#9333EA] text-white font-mono text-[9px] font-bold flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="hidden sm:inline font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
              CART
            </span>
          </button>

          {/* Cell 7: Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex items-center justify-center w-14 md:w-16 shrink-0 text-[var(--pub-muted)] hover:text-[#9333EA] transition-colors"
          >
            {theme === 'dark' ? <FaSun className="w-3.5 h-3.5" /> : <FaMoon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-50 md:hidden pointer-events-none"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="w-full pointer-events-auto border-t border-[var(--pub-border)] bg-[var(--pub-bg)] text-[var(--pub-fg)] flex items-center justify-between">
          {navLinks.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.name}
                to={item.href}
                className="relative flex-1 flex flex-col items-center justify-center py-2.5 px-1 border-r last:border-r-0 border-[var(--pub-border)] select-none"
              >
                {active && (
                  <motion.div
                    layoutId="activeBottomNavLine"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute top-0 left-0 right-0 h-[2px] bg-[#9333EA]"
                  />
                )}
                <div className="relative z-10 flex flex-col items-center justify-center gap-0.5">
                  <Icon className={`text-sm ${active ? 'text-[#9333EA]' : 'text-[var(--pub-muted)]'}`} />
                  <span className={`font-display text-[10px] font-bold tracking-[0.12em] leading-none uppercase ${active ? 'text-[var(--pub-fg)]' : 'text-[var(--pub-muted)]'}`}>
                    {item.name}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}

export default Header
