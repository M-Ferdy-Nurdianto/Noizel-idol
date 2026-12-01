import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Swal from 'sweetalert2'
import api from '../lib/api'
import { getAssetPath } from '../lib/pathUtils'
import { FaSpinner, FaSignInAlt, FaEye, FaEyeSlash, FaArrowLeft, FaCheck } from 'react-icons/fa'
import { touchAdminSession } from '../lib/authSession'

const AdminLogin = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [loginSuccess, setLoginSuccess] = useState(false)
  const [staffName, setStaffName] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    document.documentElement.classList.add('dark')
    document.body.classList.add('dark-theme')
    return () => {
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

    try {
      const response = await api.post('/auth/login', formData)

      if (response.data.success) {
        localStorage.removeItem('is_guest_mode')
        localStorage.setItem('admin_token', response.data.token)
        localStorage.setItem('admin_user', JSON.stringify(response.data.user))
        touchAdminSession()

        setStaffName(response.data.user.full_name || response.data.user.username || 'Staff')
        setLoading(false)
        setLoginSuccess(true)

        setTimeout(() => {
          navigate('/admin')
        }, 750)
      }
    } catch (error) {
      console.error('Login error:', error)
      setLoading(false)
      Swal.fire({
        icon: 'error',
        title: 'Login Gagal',
        text: error.response?.data?.error || 'Username atau password salah',
        confirmButtonColor: '#9D26FF'
      })
    }
  }

  return (
    <div className="admin-layout min-h-screen w-full bg-[#09090B] text-white flex flex-col md:flex-row relative overflow-hidden selection:bg-[#9D26FF] selection:text-white">
      {/* LEFT PANEL: Brand Showcase -> Morphs into Admin Sidebar (w-64 / 256px) on Login Success */}
      <motion.aside
        initial={false}
        animate={
          loginSuccess
            ? { width: '16rem' }
            : { width: '44%' }
        }
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:flex md:h-screen md:sticky md:top-0 bg-[#09090B]/95 backdrop-blur-xl border-r border-white/10 relative overflow-hidden flex-col justify-between shrink-0 z-20 shadow-2xl"
      >
        {/* Subtle Ambient Glows */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#9D26FF]/15 rounded-full blur-[110px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-[#24C6F5]/10 rounded-full blur-[110px] pointer-events-none" />

        <AnimatePresence mode="wait">
          {!loginSuccess ? (
            <motion.div
              key="brand-idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28 }}
              className="relative z-10 flex-1 flex flex-col items-center justify-center p-10 text-center"
            >
              <div className="w-28 h-28 mb-6 flex items-center justify-center select-none">
                <img
                  src={getAssetPath('/noize-logo.png')}
                  alt="Noize Logo"
                  className="w-full h-full object-contain drop-shadow-[0_10px_28px_rgba(157,38,255,0.4)]"
                />
              </div>
              <h2 className="text-3xl font-black tracking-tight uppercase text-white">
                NOI<span className="text-[#9D26FF]">ZE</span>
              </h2>
              <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.25em] mt-2">
                Staff Portal
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="brand-sidebar"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.38, delay: 0.18 }}
              className="relative z-10 p-6 flex flex-col justify-between h-full"
            >
              <div>
                <div className="mb-10 px-2 flex items-center gap-3">
                  <img src={getAssetPath('/noize-logo.png')} alt="Noize Logo" className="w-8 h-8 object-contain" />
                  <div>
                    <h1 className="text-xl font-black text-white tracking-tight uppercase">
                      NOI<span className="text-[#9D26FF]">ZE</span>
                    </h1>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">
                      Admin Dashboard
                    </p>
                  </div>
                </div>

                {/* Sidebar Menu Preview Skeleton */}
                <div className="space-y-2.5">
                  <div className="h-10 rounded-xl bg-[#9D26FF]/90 shadow-[0_0_20px_rgba(157,38,255,0.35)]" />
                  <div className="h-10 rounded-xl bg-white/5" />
                  <div className="h-10 rounded-xl bg-white/5" />
                  <div className="h-10 rounded-xl bg-white/5" />
                  <div className="h-10 rounded-xl bg-white/5" />
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                <FaCheck className="shrink-0" />
                <span className="truncate">Selamat datang, {staffName}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* RIGHT PANEL: Login Form -> Fades out & slides away on Login Success */}
      <main className="flex-1 min-h-screen flex items-center justify-center p-6 sm:p-10 relative">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-[#9D26FF]/8 rounded-full blur-[120px] pointer-events-none" />

        <AnimatePresence>
          {!loginSuccess && (
            <motion.div
              key="login-form-panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 40, scale: 0.98 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="w-full max-w-sm relative z-10"
            >
              {/* Mobile-only Logo Header */}
              <div className="md:hidden text-center mb-8">
                <div className="w-16 h-16 mx-auto mb-3">
                  <img
                    src={getAssetPath('/noize-logo.png')}
                    alt="Noize Logo"
                    className="w-full h-full object-contain drop-shadow-[0_4px_16px_rgba(157,38,255,0.35)]"
                  />
                </div>
                <h2 className="text-xl font-black uppercase tracking-tight">
                  NOI<span className="text-[#9D26FF]">ZE</span>
                </h2>
              </div>

              <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
                  Login <span className="text-[#9D26FF]">Staff</span>
                </h1>
                <p className="text-xs font-medium text-zinc-400 mt-1.5">
                  Masuk untuk mengelola dashboard NOIZE.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-4 py-3 bg-[#13121D] border border-white/10 text-white rounded-xl placeholder-zinc-500 focus:outline-none focus:border-[#9D26FF] focus:ring-1 focus:ring-[#9D26FF] transition-all text-sm"
                    placeholder="Enter username"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-3 pr-12 bg-[#13121D] border border-white/10 text-white rounded-xl placeholder-zinc-500 focus:outline-none focus:border-[#9D26FF] focus:ring-1 focus:ring-[#9D26FF] transition-all text-sm"
                      placeholder="Enter password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                      tabIndex="-1"
                    >
                      {showPassword ? <FaEyeSlash className="text-lg" /> : <FaEye className="text-lg" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#9D26FF] text-white font-bold py-3.5 px-4 rounded-xl hover:bg-[#8215db] transition-all shadow-[0_0_20px_rgba(157,38,255,0.35)] hover:shadow-[0_0_26px_rgba(157,38,255,0.55)] flex justify-center items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  {loading ? (
                    <>
                      <FaSpinner className="animate-spin text-lg" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <>
                      <FaSignInAlt className="text-lg" />
                      <span>Masuk Ke Dashboard</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 pt-5 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="text-zinc-400 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-2"
                >
                  <FaArrowLeft className="text-[10px]" />
                  <span>Kembali ke Home</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default AdminLogin
