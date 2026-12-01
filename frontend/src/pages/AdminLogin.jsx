import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { getAssetPath } from '../lib/pathUtils'
import { FaSpinner, FaEye, FaEyeSlash, FaUser, FaLock, FaArrowLeft, FaExclamationCircle } from 'react-icons/fa'
import { touchAdminSession } from '../lib/authSession'

// Pilih variasi background panel kiri: 'A' | 'B' | 'C' | 'D' | 'E'
const LOGIN_BG = 'A'

// Flat SVG patterns (tanpa gradient)
const PATTERN_WATERMARK_A = `url("data:image/svg+xml,%3Csvg width='240' height='120' viewBox='0 0 240 120' xmlns='http://www.w3.org/2000/svg'%3E%3Ctext x='18' y='52' transform='rotate(-15 18 52)' fill='rgba(157,38,255,0.055)' font-family='sans-serif' font-weight='900' font-size='22' letter-spacing='4'%3ENOIZE%3C/text%3E%3Ctext x='132' y='44' transform='rotate(-15 132 44)' fill='rgba(36,198,245,0.045)' font-family='sans-serif' font-weight='900' font-size='18' letter-spacing='3'%3ENOIZE%3C/text%3E%3Ctext x='72' y='104' transform='rotate(-15 72 104)' fill='rgba(157,38,255,0.045)' font-family='sans-serif' font-weight='900' font-size='20' letter-spacing='4'%3ENOIZE%3C/text%3E%3Ctext x='180' y='98' transform='rotate(-15 180 98)' fill='rgba(255,255,255,0.04)' font-family='sans-serif' font-weight='900' font-size='16' letter-spacing='3'%3ENOIZE%3C/text%3E%3C/svg%3E")`

const PATTERN_DIAGONAL_B = `url("data:image/svg+xml,%3Csvg width='28' height='28' viewBox='0 0 28 28' xmlns='http://www.w3.org/2000/svg'%3E%3Cline x1='0' y1='28' x2='28' y2='0' stroke='rgba(255,255,255,0.035)' stroke-width='1'/%3E%3C/svg%3E")`

const PATTERN_DOTS_SUBTLE = `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='12' cy='12' r='1' fill='rgba(255,255,255,0.055)'/%3E%3C/svg%3E")`

const PATTERN_SCANLINES_E = `url("data:image/svg+xml,%3Csvg width='4' height='4' viewBox='0 0 4 4' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='0' y='0' width='4' height='1' fill='rgba(255,255,255,0.03)'/%3E%3C/svg%3E")`

const EQ_BARS = [
  { h: '28%', color: 'bg-[#9D26FF]/20', delay: '0s', dur: '2.1s' },
  { h: '52%', color: 'bg-[#FF1CE3]/15', delay: '0.3s', dur: '1.8s' },
  { h: '38%', color: 'bg-[#24C6F5]/20', delay: '0.6s', dur: '2.4s' },
  { h: '70%', color: 'bg-[#9D26FF]/20', delay: '0.15s', dur: '1.9s' },
  { h: '44%', color: 'bg-[#24C6F5]/15', delay: '0.45s', dur: '2.3s' },
  { h: '64%', color: 'bg-[#FF1CE3]/20', delay: '0.8s', dur: '2.0s' },
  { h: '32%', color: 'bg-[#9D26FF]/15', delay: '0.25s', dur: '2.5s' },
  { h: '58%', color: 'bg-[#24C6F5]/20', delay: '0.55s', dur: '1.7s' },
  { h: '40%', color: 'bg-[#FF1CE3]/15', delay: '0.9s', dur: '2.2s' },
  { h: '74%', color: 'bg-[#9D26FF]/20', delay: '0.1s', dur: '2.0s' },
  { h: '48%', color: 'bg-[#24C6F5]/15', delay: '0.7s', dur: '2.3s' },
  { h: '34%', color: 'bg-[#FF1CE3]/20', delay: '0.4s', dur: '1.9s' },
]

const LeftPanelBackground = ({ variant }) => {
  if (variant === 'A') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: PATTERN_WATERMARK_A, backgroundRepeat: 'repeat', backgroundSize: '240px 120px' }}
      />
    )
  }

  if (variant === 'B') {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: PATTERN_DIAGONAL_B, backgroundRepeat: 'repeat', backgroundSize: '28px 28px' }}
        />
        <svg
          viewBox="0 0 400 400"
          className="absolute -top-20 -left-20 w-[380px] h-[380px]"
          fill="none"
        >
          <polygon points="40,340 200,40 360,340" stroke="#9D26FF" strokeOpacity="0.16" strokeWidth="2" />
        </svg>
        <svg
          viewBox="0 0 400 400"
          className="absolute -bottom-24 -right-24 w-[420px] h-[420px]"
          fill="none"
        >
          <polygon points="360,60 200,360 40,60" stroke="#24C6F5" strokeOpacity="0.14" strokeWidth="2" />
        </svg>
      </div>
    )
  }

  if (variant === 'C') {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: PATTERN_DOTS_SUBTLE, backgroundRepeat: 'repeat', backgroundSize: '24px 24px' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-36 px-6 flex items-end gap-2">
          {EQ_BARS.map((bar, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-t-sm animate-login-eq ${bar.color}`}
              style={{
                height: bar.h,
                animationDelay: bar.delay,
                animationDuration: bar.dur
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'D') {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <svg viewBox="0 0 220 220" className="absolute top-0 left-0 w-56 h-56 opacity-25" fill="#9D26FF">
          {[0, 1, 2, 3, 4, 5].map((row) =>
            [0, 1, 2, 3, 4, 5].map((col) => {
              const dist = row + col
              if (dist > 6) return null
              const r = Math.max(1.2, 4.8 - dist * 0.6)
              return <circle key={`${row}-${col}`} cx={18 + col * 28} cy={18 + row * 28} r={r} />
            })
          )}
        </svg>
      </div>
    )
  }

  if (variant === 'E') {
    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: PATTERN_SCANLINES_E, backgroundRepeat: 'repeat', backgroundSize: '4px 4px' }}
        />
        <svg viewBox="0 0 600 220" className="w-[130%] max-w-none select-none opacity-15" fill="none">
          <text
            x="50%"
            y="58%"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="sans-serif"
            fontWeight="900"
            fontSize="165"
            letterSpacing="14"
            stroke="#9D26FF"
            strokeWidth="1.5"
            fill="none"
          >
            NOIZE
          </text>
        </svg>
      </div>
    )
  }

  return null
}

const AdminLogin = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [loginSuccess, setLoginSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Admin | NOIZE'
    document.documentElement.classList.add('dark')
    document.body.classList.add('dark-theme')
    return () => {
      document.title = prevTitle
      const savedTheme = localStorage.getItem('noize-theme')
      if (savedTheme === 'light') {
        document.documentElement.classList.remove('dark')
        document.documentElement.classList.add('light')
        document.body.classList.remove('dark-theme')
        document.body.classList.add('light-theme')
      }
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading || loginSuccess) return
    setLoading(true)
    setErrorMsg('')

    try {
      const response = await api.post('/auth/login', formData)

      if (response.data.success) {
        localStorage.removeItem('is_guest_mode')
        localStorage.setItem('admin_token', response.data.token)
        localStorage.setItem('admin_user', JSON.stringify(response.data.user))
        touchAdminSession()

        const prefersReduced = typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

        if (prefersReduced) {
          navigate('/admin')
          return
        }

        setLoading(false)
        setLoginSuccess(true)
        setTimeout(() => {
          navigate('/admin')
        }, 600)
      }
    } catch (error) {
      console.error('Login error:', error)
      setErrorMsg('Username atau password salah.')
      setShakeKey((k) => k + 1)
      setLoading(false)
    }
  }

  const isGlitchVariant = LOGIN_BG === 'D'

  return (
    <div className="admin-layout min-h-screen w-full bg-[#0a0a0f] text-white flex flex-col md:flex-row overflow-hidden">
      {/* PANEL KIRI (50% desktop -> mengecil halus menjadi sidebar w-64 saat login berhasil) */}
      <aside
        className={`w-full bg-[#0d0d14] border-b md:border-b-0 md:border-r border-[#9D26FF]/20 relative overflow-hidden flex items-center justify-center py-6 px-6 md:p-0 shrink-0 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          loginSuccess ? 'md:w-64' : 'md:w-1/2'
        }`}
      >
        <LeftPanelBackground variant={LOGIN_BG} />

        {/* State normal: Logo besar + NOIZE + ADMIN */}
        <div
          className={`relative z-10 flex md:flex-col items-center gap-4 md:gap-0 text-center select-none transition-all duration-300 motion-reduce:transition-none ${
            loginSuccess ? 'md:opacity-0 md:scale-95 md:pointer-events-none' : 'opacity-100 scale-100'
          }`}
        >
          <div className="relative w-12 h-12 md:w-36 md:h-36 md:mb-6 flex items-center justify-center">
            {isGlitchVariant && (
              <>
                <img
                  src={getAssetPath('/noize-logo.png')}
                  alt=""
                  aria-hidden="true"
                  className="hidden md:block absolute inset-0 w-full h-full object-contain opacity-45 translate-x-[4px] translate-y-[2px] pointer-events-none"
                  style={{ filter: 'drop-shadow(0 0 0 #FF1CE3)' }}
                />
                <img
                  src={getAssetPath('/noize-logo.png')}
                  alt=""
                  aria-hidden="true"
                  className="hidden md:block absolute inset-0 w-full h-full object-contain opacity-45 -translate-x-[8px] -translate-y-[2px] pointer-events-none"
                  style={{ filter: 'drop-shadow(0 0 0 #24C6F5)' }}
                />
              </>
            )}
            <img
              src={getAssetPath('/noize-logo.png')}
              alt="NOIZE"
              className="relative w-full h-full object-contain drop-shadow-[0_6px_0_rgba(0,0,0,0.6)]"
            />
          </div>

          <div className="text-left md:text-center">
            <div className="text-xl md:text-4xl font-black tracking-tight uppercase text-white leading-none">
              NOIZE
            </div>
            <div className="text-[10px] md:text-xs font-bold text-[#9D26FF] uppercase tracking-[0.35em] mt-1 md:mt-2.5">
              ADMIN
            </div>
          </div>
        </div>

        {/* State setelah login berhasil: morph menjadi Sidebar Admin (w-64) */}
        <div
          aria-hidden={!loginSuccess}
          className={`hidden md:flex absolute inset-0 z-20 bg-[#09090B] p-6 flex-col justify-between transition-opacity duration-300 delay-150 motion-reduce:transition-none ${
            loginSuccess ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div>
            <div className="mb-10 px-2 flex items-center gap-3">
              <img src={getAssetPath('/noize-logo.png')} alt="" className="w-8 h-8 object-contain" />
              <div>
                <div className="text-xl font-black text-white tracking-tight uppercase">
                  NOI<span className="text-[#9D26FF]">ZE</span>
                </div>
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">
                  ADMIN
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-11 rounded-xl bg-[#9D26FF]" />
              <div className="h-11 rounded-xl bg-white/[0.04]" />
              <div className="h-11 rounded-xl bg-white/[0.04]" />
              <div className="h-11 rounded-xl bg-white/[0.04]" />
              <div className="h-11 rounded-xl bg-white/[0.04]" />
            </div>
          </div>
          <div className="h-11 rounded-xl bg-red-500/10 border border-red-500/20" />
        </div>
      </aside>

      {/* PANEL KANAN (50% desktop -> memudar & geser keluar saat login berhasil) */}
      <main
        className="flex-1 bg-[#0a0a0f] flex items-center justify-center p-5 sm:p-10"
        style={{ backgroundImage: PATTERN_DOTS_SUBTLE, backgroundRepeat: 'repeat', backgroundSize: '24px 24px' }}
      >
        <div
          key={shakeKey}
          className={`w-full max-w-md bg-[#12121A]/95 border border-white/[0.08] rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] p-7 sm:p-9 transition-all duration-300 ease-out motion-reduce:transition-none ${
            loginSuccess
              ? 'opacity-0 translate-x-8 scale-[0.98] pointer-events-none'
              : 'opacity-100 translate-x-0 scale-100'
          } ${shakeKey > 0 ? 'animate-login-shake' : ''}`}
        >
          <h1 className="text-3xl font-black tracking-tight text-white uppercase mb-7">
            ADMIN
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <FaUser
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm pointer-events-none"
              />
              <input
                type="text"
                aria-label="Username"
                value={formData.username}
                onChange={(e) => {
                  setFormData({ ...formData, username: e.target.value })
                  if (errorMsg) setErrorMsg('')
                }}
                className="w-full pl-11 pr-4 py-3.5 bg-[#0a0a0f] border border-white/10 text-white rounded-xl placeholder-zinc-500 text-sm transition-all duration-200 focus:outline-none focus:border-[#9D26FF] focus:ring-2 focus:ring-[#9D26FF]/30"
                placeholder="Username"
                autoComplete="username"
                required
              />
            </div>

            <div className="relative">
              <FaLock
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-sm pointer-events-none"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                aria-label="Password"
                value={formData.password}
                onChange={(e) => {
                  setFormData({ ...formData, password: e.target.value })
                  if (errorMsg) setErrorMsg('')
                }}
                className="w-full pl-11 pr-12 py-3.5 bg-[#0a0a0f] border border-white/10 text-white rounded-xl placeholder-zinc-500 text-sm transition-all duration-200 focus:outline-none focus:border-[#9D26FF] focus:ring-2 focus:ring-[#9D26FF]/30"
                placeholder="Password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors p-1 focus:outline-none focus:text-[#9D26FF]"
                tabIndex={-1}
              >
                {showPassword ? <FaEyeSlash className="text-base" /> : <FaEye className="text-base" />}
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-medium"
              >
                <FaExclamationCircle className="shrink-0 text-sm" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#9D26FF] hover:bg-[#AA42FF] text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] shadow-[0_6px_0_rgba(74,14,128,0.55)] flex justify-center items-center gap-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin text-base" />
                  <span>Masuk...</span>
                </>
              ) : (
                <span>Masuk</span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="group text-zinc-400 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-2 focus:outline-none focus:text-white"
            >
              <FaArrowLeft className="text-[10px] transition-transform duration-200 group-hover:-translate-x-1" />
              <span>Ke website</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminLogin
