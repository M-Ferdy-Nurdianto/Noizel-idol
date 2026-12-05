import { FaSun, FaMoon } from 'react-icons/fa'
import { useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const isDark = theme === 'dark'
  const isAdmin = pathname.startsWith('/admin')

  // Public pages use the toggle cell inside Header; keep the floating one for admin only.
  if (!isAdmin) return null

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="fixed top-3 right-3 sm:top-4 sm:right-4 z-[999] w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-nz-surface backdrop-blur-md border border-nz-border text-nz-text hover:bg-nz-hover hover:border-nz-primary/50 transition-all duration-200 shadow-lg"
    >
      {isDark ? (
        <FaSun className="w-4 h-4 text-amber-400" />
      ) : (
        <FaMoon className="w-4 h-4 text-nz-primary" />
      )}
    </button>
  )
}
