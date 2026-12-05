import { useState, useEffect, useRef, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { getAssetPath } from '../lib/pathUtils'
import { nzToast } from '../components/ui/NzToast'
import SectionBackdrop from '../components/ui/SectionBackdrop'
import KineticMarquee from '../components/ui/KineticMarquee'
import api from '../lib/api'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useShopCart } from '../hooks/useShopCart'
import { useFlyToCart } from '../context/FlyToCartContext'

// Refactored Components
import ChekiSection from '../components/shop/ChekiSection'
import MerchSection from '../components/shop/MerchSection'
import CartDrawer from '../components/shop/CartDrawer'
import MerchDetailModal from '../components/shop/MerchDetailModal'
import CheckoutProcess from '../components/shop/CheckoutProcess'
import { FaShoppingCart, FaChevronRight, FaChevronDown } from 'react-icons/fa'

// In-memory cache for instant navigation without re-loading screen
let cachedShopData = {
  config: null,
  members: null,
  groupMember: null,
  events: null,
  merch: null,
}

const MONTH_MAP = {
  jan: 0, januari: 0, january: 0,
  feb: 1, februari: 1, february: 1,
  mar: 2, maret: 2, march: 2,
  apr: 3, april: 3,
  mei: 4, may: 4,
  jun: 5, juni: 5, june: 5,
  jul: 6, juli: 6, july: 6,
  agu: 7, agustus: 7, august: 7,
  sep: 8, september: 8,
  okt: 9, oktober: 9, october: 9,
  nov: 10, november: 10,
  des: 11, desember: 11, december: 11
}

const parseEventDate = (ev) => {
  if (!ev) return 0
  const year = parseInt(ev.tahun, 10) || new Date().getFullYear()
  const monthKey = String(ev.bulan || '').toLowerCase().trim()
  const month = MONTH_MAP[monthKey] ?? 0
  const day = parseInt(ev.tanggal, 10) || 1
  return new Date(year, month, day).getTime()
}

// YYYY.MM.DD badge for the header event summary
const formatEventDate = (ev) => {
  if (!ev) return '—'
  const pad = (n) => String(n).padStart(2, '0')
  const year = parseInt(ev.tahun, 10) || new Date().getFullYear()
  const month = (MONTH_MAP[String(ev.bulan || '').toLowerCase().trim()] ?? 0) + 1
  const day = parseInt(ev.tanggal, 10) || 1
  return `${year}.${pad(month)}.${pad(day)}`
}

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')?.toLowerCase()
  const activeTab = tabParam === 'merch' ? 'merch' : 'cheki'
  const eventParam = searchParams.get('event')

  const { triggerFly } = useFlyToCart()
  const [config, setConfig] = useState(cachedShopData.config || {})
  const [members, setMembers] = useState(cachedShopData.members || [])
  const [groupMember, setGroupMember] = useState(cachedShopData.groupMember)
  const [events, setEvents] = useState(cachedShopData.events || [])
  const [loading, setLoading] = useState(!cachedShopData.events)
  const [copied, setCopied] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('transfer')
  const [step, setStep] = useState(1)
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false)

  // Cheki checkout form state
  const [formData, setFormData] = useState({ nama_panggilan: '', kontak: '', catatan: '' })
  const [file, setFile] = useState(null)
  const [filePreview, setFilePreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [orderSuccess, setOrderSuccess] = useState(null)
  const [receiptData, setReceiptData] = useState(null)
  const [activeDropdownId, setActiveDropdownId] = useState(null)
  const fileInputRef = useRef(null)

  // Merch State
  const [merch, setMerch] = useState(cachedShopData.merch || [])
  const [merchForm, setMerchForm] = useState({ nama_lengkap: '', whatsapp: '', instagram: '', catatan: '' })
  const [merchFile, setMerchFile] = useState(null)
  const [merchFilePreview, setMerchFilePreview] = useState(null)
  const [merchSubmitting, setMerchSubmitting] = useState(false)
  const [merchUploading, setMerchUploading] = useState(false)
  const [merchTurnstileToken, setMerchTurnstileToken] = useState('')
  const [merchOrderSuccess, setMerchOrderSuccess] = useState(null)
  const [merchReceiptData, setMerchReceiptData] = useState(null)
  const [maskContact, setMaskContact] = useState(false)
  const [maskMerchContact, setMaskMerchContact] = useState(false)
  const merchFileInputRef = useRef(null)
  const [selectedMerch, setSelectedMerch] = useState(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [activeSlide, setActiveSlide] = useState(0)

  // Cart Hook with config and events synchronization
  const cartHook = useShopCart(config, events)

  // Urutkan event dari tanggal terdekat
  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => parseEventDate(a) - parseEventDate(b))
  }, [events])

  // Event terpilih dari URL (?event=<id>) atau fallback ke event terdekat
  const selectedEventId = useMemo(() => {
    if (eventParam && sortedEvents.some(e => String(e.id) === String(eventParam))) {
      return eventParam
    }
    return sortedEvents[0]?.id || ''
  }, [eventParam, sortedEvents])

  const handleSelectEvent = (eventId) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.set('tab', 'cheki')
    newParams.set('event', eventId)
    setSearchParams(newParams)
  }

  const handleTabChange = (newTab) => {
    if (newTab === activeTab) return
    const newParams = new URLSearchParams(searchParams)
    newParams.set('tab', newTab)
    if (newTab === 'cheki') {
      const targetEventId = eventParam && sortedEvents.some(e => String(e.id) === String(eventParam))
        ? eventParam
        : (sortedEvents[0]?.id || '')
      if (targetEventId) newParams.set('event', targetEventId)
    } else {
      newParams.delete('event')
    }
    setSearchParams(newParams)
  }

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.custom-dropdown-container')) {
        setActiveDropdownId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const sanitizeName = (name) => (name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const getMemberImage = (member) => {
    if (member?.is_secret) {
      if (member.silhouette_image_url) {
        return getAssetPath(member.silhouette_image_url)
      }
      return getAssetPath('/images/members/placeholder.svg')
    }

    if (member?.shop_image_url) {
      return getAssetPath(member.shop_image_url)
    }
    if (member?.image_url) {
      return getAssetPath(member.image_url)
    }
    const clean = member?.member_id || sanitizeName(member?.nama_panggung || '')
    if (clean) return getAssetPath(`/images/shop/${clean}.webp`)
    return getAssetPath('/images/members/placeholder.svg')
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [configRes, membersRes, eventsRes] = await Promise.all([
          api.get('/config'),
          api.get('/members'),
          api.get('/events?is_past=false')
        ])

        try {
          const merchRes = await api.get('/merchandise')
          if (merchRes.data.success) {
            setMerch(merchRes.data.data)
            cachedShopData.merch = merchRes.data.data
          }
        } catch (_) {}
        
        if (configRes.data.success) {
          setConfig(configRes.data.data)
          cachedShopData.config = configRes.data.data
        }

        if (membersRes.data.success) {
          const activeMembers = membersRes.data.data.filter(m => m.member_id !== 'group' && m.hadir !== false)
          setMembers(activeMembers)
          cachedShopData.members = activeMembers
          const grp = membersRes.data.data.find(m => m.member_id === 'group')
          if (grp) {
            setGroupMember(grp)
            cachedShopData.groupMember = grp
          }
        }

        if (eventsRes.data.success) {
          setEvents(eventsRes.data.data)
          cachedShopData.events = eventsRes.data.data
        }
      } catch (err) {
        console.error('Failed to load shop data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      setFilePreview(URL.createObjectURL(selectedFile))
    }
  }

  const handleMerchFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setMerchFile(selectedFile)
      setMerchFilePreview(URL.createObjectURL(selectedFile))
    }
  }

  const paymentCheki = {
    bank: config?.payment_bank || config?.payment_cheki_bank || 'BCA',
    rekening: (config?.payment_rekening && config.payment_rekening !== '-') 
      ? config.payment_rekening 
      : (config?.payment_cheki_rekening && config.payment_cheki_rekening !== '-') 
        ? config.payment_cheki_rekening 
        : '0902683273',
    atasNama: (config?.payment_atas_nama && config.payment_atas_nama !== '-') 
      ? config.payment_atas_nama 
      : (config?.payment_cheki_atas_nama && config.payment_cheki_atas_nama !== '-') 
        ? config.payment_cheki_atas_nama 
        : 'NOIZE',
    method: config?.payment_method || config?.payment_cheki_method || 'Manual TF',
    transferActive: config?.payment_cheki_transfer_active !== undefined ? config.payment_cheki_transfer_active === 'true' : true,
    qrisActive: config?.payment_cheki_qris_active === 'true',
    qrisImage: config?.payment_cheki_qris_image || ''
  }

  const paymentMerch = {
    bank: config?.payment_merch_bank || config?.payment_bank || 'BCA',
    rekening: (config?.payment_merch_rekening && config.payment_merch_rekening !== '-') 
      ? config.payment_merch_rekening 
      : (config?.payment_rekening && config.payment_rekening !== '-') 
        ? config.payment_rekening 
        : '0902683273',
    atasNama: (config?.payment_merch_atas_nama && config.payment_merch_atas_nama !== '-') 
      ? config.payment_merch_atas_nama 
      : (config?.payment_atas_nama && config.payment_atas_nama !== '-') 
        ? config.payment_atas_nama 
        : 'NOIZE',
    method: config?.payment_merch_method || config?.payment_method || 'Manual TF',
    transferActive: config?.payment_merch_transfer_active !== undefined ? config.payment_merch_transfer_active === 'true' : true,
    qrisActive: config?.payment_merch_qris_active === 'true',
    qrisImage: config?.payment_merch_qris_image || ''
  }

  const currentPayment = step === 2 ? paymentCheki : paymentMerch

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      nzToast.error('Silakan upload bukti pembayaran!')
      return
    }

    setSubmitting(true)
    setUploading(true)

    try {
      const uploadData = new FormData()
      uploadData.append('file', file)
      uploadData.append('payment_proof', file)
      const uploadRes = await api.post('/upload/payment-proof', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (!uploadRes.data.success) {
        throw new Error(uploadRes.data.error || uploadRes.data.message || 'Gagal mengupload bukti pembayaran')
      }

      const paymentProofUrl = uploadRes.data.data.url
      setUploading(false)

      const orderData = {
        nama_panggilan: formData.nama_panggilan,
        kontak: formData.kontak,
        catatan: formData.catatan,
        payment_proof_url: paymentProofUrl,
        payment_method: selectedPaymentMethod || 'transfer',
        items: cartHook.cart.map(item => ({
          member_id: item.type === 'member' ? (item.member_id || item.id) : null,
          quantity: item.quantity,
          type: item.type,
          price: item.price,
          nama: item.displayName || item.name || item.nama,
          event_id: item.event_id
        })),
        turnstileToken: turnstileToken || 'dev-turnstile-token',
        turnstile_token: turnstileToken || 'dev-turnstile-token',
        'cf-turnstile-response': turnstileToken || 'dev-turnstile-token'
      }

      const res = await api.post('/orders', orderData)

      if (res.data.success) {
        const savedCart = [...cartHook.cart]
        const savedTotal = cartHook.totalHarga
        if (typeof cartHook.clearCart === 'function') cartHook.clearCart()
        else cartHook.setCart([])

        const uniqueEvents = [...new Set(savedCart.map(item => {
          const ev = events.find(e => String(e.id) === String(item.event_id))
          return ev ? ev.nama : item.event_name
        }).filter(Boolean))]

        const orderObj = res.data.order || res.data.data?.order || res.data.data || res.data || {}
        const orderId = orderObj.order_number || res.data.order_number || orderObj.id || res.data.order_id || `NZ${Date.now()}`
        const finalOrderNumber = orderObj.order_number || res.data.order_number || orderId

        const orderSummary = {
          orderId,
          order_number: finalOrderNumber,
          orderNumber: finalOrderNumber,
          isMerch: false,
          date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          customerName: formData.nama_panggilan,
          nama: formData.nama_panggilan,
          kontak: formData.kontak,
          catatan: formData.catatan || '-',
          eventName: uniqueEvents.join(', ') || '-',
          items: orderData.items.map(item => ({
            name: item.nama,
            quantity: item.quantity,
            price: item.price
          })),
          total: savedTotal,
          status: 'Menunggu Verifikasi',
          paymentMethod: selectedPaymentMethod || 'transfer',
          payment_method: selectedPaymentMethod || 'transfer',
          createdAt: new Date().toLocaleString('id-ID', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':').replace(/\//g, '/')
        }
        setReceiptData(orderSummary)
        setOrderSuccess(orderObj)
        setStep(3)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        throw new Error(res.data.error || res.data.message || 'Gagal membuat pesanan')
      }
    } catch (err) {
      console.error(err)
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Terjadi kesalahan saat memproses pesanan'
      nzToast.error(errorMsg)
    } finally {
      setSubmitting(false)
      setUploading(false)
    }
  }

  const handleMerchSubmit = async (e) => {
    e.preventDefault()
    if (!merchFile) {
      nzToast.error('Silakan upload bukti pembayaran!')
      return
    }

    setMerchSubmitting(true)
    setMerchUploading(true)

    try {
      const uploadData = new FormData()
      uploadData.append('file', merchFile)
      uploadData.append('payment_proof', merchFile)
      const uploadRes = await api.post('/upload/payment-proof', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (!uploadRes.data.success) {
        throw new Error(uploadRes.data.error || uploadRes.data.message || 'Gagal mengupload bukti pembayaran')
      }

      const paymentProofUrl = uploadRes.data.data.url
      setMerchUploading(false)

      const orderData = {
        nama_lengkap: merchForm.nama_lengkap,
        whatsapp: merchForm.whatsapp,
        instagram: merchForm.instagram,
        catatan: merchForm.catatan,
        payment_proof_url: paymentProofUrl,
        payment_method: selectedPaymentMethod || 'transfer',
        items: cartHook.merchCart.map(item => ({
          merchandise_id: item.id,
          quantity: item.quantity,
          size: item.size || null,
          harga: item.harga,
          nama: item.nama,
          gambar_url: item.gambar_url
        })),
        turnstileToken: merchTurnstileToken || 'dev-turnstile-token',
        turnstile_token: merchTurnstileToken || 'dev-turnstile-token',
        'cf-turnstile-response': merchTurnstileToken || 'dev-turnstile-token'
      }

      // Kirim pesanan merchandise
      let res
      try {
        res = await api.post('/merch-orders', orderData)
      } catch (postErr) {
        if (postErr.response?.status === 404) {
          res = await api.post('/orders/merchandise', orderData)
        } else {
          throw postErr
        }
      }

      if (res.data.success) {
        const savedMerchTotal = cartHook.totalMerchHarga
        if (typeof cartHook.clearMerchCart === 'function') cartHook.clearMerchCart()
        else cartHook.setMerchCart([])

        const orderObj = res.data.order || res.data.data?.order || res.data.data || res.data || {}
        const orderId = orderObj.order_number || res.data.order_number || orderObj.id || res.data.order_id || `NZM${Date.now()}`
        const finalOrderNumber = orderObj.order_number || res.data.order_number || orderId

        const orderSummary = {
          orderId,
          order_number: finalOrderNumber,
          orderNumber: finalOrderNumber,
          isMerch: true,
          date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
          customerName: merchForm.nama_lengkap,
          nama: merchForm.nama_lengkap,
          nama_lengkap: merchForm.nama_lengkap,
          whatsapp: merchForm.whatsapp,
          instagram: merchForm.instagram,
          catatan: merchForm.catatan || '-',
          eventName: null,
          items: orderData.items.map(item => ({
            name: item.nama,
            size: item.size || null,
            quantity: item.quantity,
            price: item.harga
          })),
          total: savedMerchTotal,
          status: 'Menunggu Verifikasi',
          paymentMethod: selectedPaymentMethod || 'transfer',
          payment_method: selectedPaymentMethod || 'transfer',
          createdAt: new Date().toLocaleString('id-ID', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':').replace(/\//g, '/')
        }
        setMerchReceiptData(orderSummary)
        setMerchOrderSuccess(orderObj)
        setStep(5)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        throw new Error(res.data.error || res.data.message || 'Gagal membuat pesanan')
      }
    } catch (err) {
      console.error(err)
      const errorMsg = err.response?.data?.error || err.response?.data?.message || err.message || 'Terjadi kesalahan saat memproses pesanan merchandise'
      nzToast.error(errorMsg)
    } finally {
      setMerchSubmitting(false)
      setMerchUploading(false)
    }
  }

  // Primary event for checkout theme accents
  const activeEvent = sortedEvents.find(e => String(e.id) === String(selectedEventId)) || sortedEvents[0]
  const isSpecialEvent = Boolean(activeEvent?.is_special || activeEvent?.type === 'special' || activeEvent?.theme_name)
  const themeColor = isSpecialEvent ? (activeEvent?.theme_color || '#FF6B9D') : '#9D26FF'

  // Step 1 ends on the full-bleed GROUP CHEKI band; no bottom padding so it meets the closing marquee + Footer with no void.
  const mainPadding = step === 1 ? 'pb-0' : 'pb-8 lg:pb-16'

  return (
    <div className="min-h-screen text-[var(--pub-fg)] relative bg-[var(--pub-bg)] overflow-x-hidden">
      <Header 
        cartCount={cartHook.cart.length + cartHook.merchCart.length} 
        onCartClick={() => {
          if (step !== 1) setStep(1)
          setIsCartDrawerOpen(true)
        }} 
      />
      
      <main className={`relative z-10 pt-28 sm:pt-32 ${mainPadding}`}>
        {step === 1 ? (
          <div>
            <div className="container mx-auto max-w-7xl px-4 sm:px-6">
              {/* ARCHITECTURAL HEADER — OFFICIAL STORE */}
              <div className="relative overflow-x-clip">
              <SectionBackdrop variant="signal-trace" />
              <div className="relative z-10 border-b border-[var(--pub-border)] pb-7 sm:pb-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
                  <div className="lg:col-span-8">
                    <span className="font-mono text-[11px] font-bold tracking-[0.22em] text-[var(--pub-muted)] block mb-3 uppercase">
                      03 // Cheki &amp; Merch
                    </span>
                    <h1 className="font-display text-5xl sm:text-7xl md:text-8xl font-bold tracking-[-0.04em] uppercase leading-[0.88] text-[var(--pub-fg)]">
                      Official Store<span className="text-[#9333EA]">.</span>
                    </h1>
                  </div>
                  <div className="lg:col-span-4">
                    <div className="border border-[var(--pub-border)] px-4 py-3">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#9333EA] block mb-1">
                        Order Notice
                      </span>
                      <p className="text-xs text-[var(--pub-muted)] leading-relaxed">
                        {activeTab === 'merch'
                          ? 'Pilih ukuran, masukkan ke keranjang, lalu selesaikan pembayaran.'
                          : 'Pesan tiket cheki untuk sesi foto bersama member NOIZE di event terdekat.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* UNIFIED SEGMENTED CONTROL BAR */}
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 border-b border-[var(--pub-border)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--pub-border)] mb-8 sm:mb-10">
                {/* Cells 1-2: tabs */}
                <div className="lg:col-span-4 grid grid-cols-2 divide-x divide-[var(--pub-border)]">
                  <button
                    type="button"
                    onClick={() => handleTabChange('cheki')}
                    className={`px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                      activeTab === 'cheki'
                        ? 'bg-[#9333EA] text-white'
                        : 'text-[var(--pub-muted)] hover:text-[var(--pub-fg)]'
                    }`}
                  >
                    01 Cheki
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange('merch')}
                    className={`px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                      activeTab === 'merch'
                        ? 'bg-[#9333EA] text-white'
                        : 'text-[var(--pub-muted)] hover:text-[var(--pub-fg)]'
                    }`}
                  >
                    02 Merch
                  </button>
                </div>

                {/* Cell 3: active event / batch summary */}
                <div className="lg:col-span-5 px-6 py-4 flex items-center gap-4">
                  {activeTab === 'cheki' && activeEvent ? (
                    <>
                      <span className="font-mono text-[10px] font-bold tracking-wider text-[var(--pub-fg)] border border-[var(--pub-border)] px-2 py-1 shrink-0">
                        {formatEventDate(activeEvent)}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-sm font-bold text-[var(--pub-fg)] uppercase tracking-tight truncate">
                          {activeEvent.nama || 'Event'}
                        </span>
                        {activeEvent.lokasi && (
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--pub-muted)] truncate">
                            {activeEvent.lokasi}
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--pub-muted)]">
                      {activeTab === 'merch' ? 'Official Merchandise Batch' : 'No Active Event'}
                    </span>
                  )}
                </div>

                {/* Cell 4: switch event dropdown */}
                <div className="lg:col-span-3 flex items-center justify-center px-4 py-3">
                  {activeTab === 'cheki' && sortedEvents.length > 0 ? (
                    <div className="relative w-full">
                      <select
                        value={selectedEventId}
                        onChange={(e) => handleSelectEvent(e.target.value)}
                        aria-label="Switch event"
                        className="w-full appearance-none rounded-none bg-[var(--pub-bg)] border border-[var(--pub-border)] text-[var(--pub-fg)] font-mono text-[11px] font-bold uppercase tracking-wider px-3 py-3 pr-8 cursor-pointer hover:border-[#9333EA] transition-colors"
                      >
                        {sortedEvents.map(ev => (
                          <option key={ev.id} value={ev.id} className="bg-[var(--pub-bg)] text-[var(--pub-fg)]">
                            {ev.nama || 'Event'}
                          </option>
                        ))}
                      </select>
                      <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[var(--pub-muted)] pointer-events-none" />
                    </div>
                  ) : (
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--pub-muted)]">
                      Switch Event
                    </span>
                  )}
                </div>
              </div>
              </div>

              {/* MAIN CONTENT GRID (Cheki / Merch) */}
              <div className="w-full">
                <AnimatePresence mode="wait">
                  {activeTab === 'merch' ? (
                    <motion.div
                      key="merch-tab"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                    >
                      <MerchSection
                        loading={loading}
                        merch={merch}
                        merchCart={cartHook.merchCart}
                        setSelectedMerch={setSelectedMerch}
                        addToMerchCart={cartHook.addToMerchCart}
                        onSwitchTab={handleTabChange}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="cheki-tab"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                    >
                      <ChekiSection
                        loading={loading}
                        events={sortedEvents}
                        selectedEventId={selectedEventId}
                        onSelectEvent={handleSelectEvent}
                        members={members}
                        groupMember={groupMember}
                        config={config}
                        cart={cartHook.cart}
                        addToCart={cartHook.addToCart}
                        updateQuantity={cartHook.updateQuantity}
                        getMemberImage={getMemberImage}
                        getAssetPath={getAssetPath}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* FLOATING BOTTOM CART BAR */}
            <AnimatePresence>
              {(cartHook.cart.length > 0 || cartHook.merchCart.length > 0) && (
                <>
                  {/* Desktop: Floating Bottom Center Bar */}
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 50, opacity: 0 }}
                    className="hidden lg:flex fixed bottom-5 inset-x-0 z-40 justify-center px-4 pointer-events-none"
                  >
                    <div
                      onClick={() => setIsCartDrawerOpen(prev => !prev)}
                      className="pointer-events-auto w-full max-w-lg p-3 rounded-none bg-[var(--pub-bg)] border border-[var(--pub-border)] text-[var(--pub-fg)] shadow-2xl flex items-center justify-between gap-3 hover:border-[#9333EA] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-none bg-[#9333EA] flex items-center justify-center text-white text-sm shrink-0">
                          <FaShoppingCart />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11px] text-[var(--pub-muted)] font-mono uppercase tracking-wider block leading-tight truncate">
                            {cartHook.cart.length + cartHook.merchCart.length} item di keranjang
                          </span>
                          <span className="text-base font-bold text-[var(--pub-fg)] block leading-tight mt-0.5 font-mono">
                            IDR {(cartHook.totalHarga + cartHook.totalMerchHarga).toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setIsCartDrawerOpen(prev => !prev)
                        }}
                        className="pub-wipe-btn px-4 py-2.5 rounded-none bg-[#09090B] text-white text-xs font-bold uppercase tracking-[0.14em] flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <span>Lihat Keranjang</span>
                        <FaChevronRight className="text-[10px] pub-arrow-kinetic" />
                      </button>
                    </div>
                  </motion.div>

                  {/* Mobile: Compact Mini Bar di Pojok Kanan Bawah */}
                  <motion.button
                    type="button"
                    initial={{ scale: 0.85, opacity: 0, y: 16 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.85, opacity: 0, y: 16 }}
                    onClick={() => setIsCartDrawerOpen(prev => !prev)}
                    className="lg:hidden fixed bottom-24 right-4 z-40 flex items-center gap-2.5 pl-2 pr-3.5 py-2 rounded-none bg-[var(--pub-bg)] border border-[var(--pub-border)] text-[var(--pub-fg)] shadow-2xl active:scale-95 transition-transform"
                  >
                    <span className="relative w-8 h-8 rounded-none bg-[#9333EA] flex items-center justify-center text-white text-xs shrink-0">
                      <FaShoppingCart />
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-none bg-[#F4F4F5] text-[#09090B] text-[10px] font-black flex items-center justify-center">
                        {cartHook.cart.length + cartHook.merchCart.length}
                      </span>
                    </span>
                    <span className="text-xs font-bold tracking-tight font-mono">
                      IDR {(cartHook.totalHarga + cartHook.totalMerchHarga).toLocaleString('id-ID')}
                    </span>
                    <FaChevronRight className="text-[10px] text-[#9333EA]" />
                  </motion.button>
                </>
              )}
            </AnimatePresence>

            {/* SLIDE-OVER CART DRAWER */}
            <CartDrawer
              isOpen={isCartDrawerOpen}
              onClose={() => setIsCartDrawerOpen(false)}
              cart={cartHook.cart}
              merchCart={cartHook.merchCart}
              updateQuantity={cartHook.updateQuantity}
              removeFromCart={cartHook.removeFromCart}
              updateMerchQuantity={cartHook.updateMerchQuantity}
              removeFromMerchCart={cartHook.removeFromMerchCart}
              totalHarga={cartHook.totalHarga}
              totalMerchHarga={cartHook.totalMerchHarga}
              onCheckoutCheki={() => {
                setIsCartDrawerOpen(false)
                setStep(2)
              }}
              onCheckoutMerch={() => {
                setIsCartDrawerOpen(false)
                setStep(4)
              }}
            />
          </div>
        ) : (
          <CheckoutProcess 
            step={step} setStep={setStep} {...cartHook}
            formData={formData} setFormData={setFormData} merchForm={merchForm} setMerchForm={setMerchForm}
            file={file} setFile={setFile} filePreview={filePreview} setFilePreview={setFilePreview}
            merchFile={merchFile} setMerchFile={setMerchFile} merchFilePreview={merchFilePreview} setMerchFilePreview={setMerchFilePreview}
            events={sortedEvents} submitting={submitting} uploading={uploading} merchSubmitting={merchSubmitting} merchUploading={merchUploading}
            handleSubmit={handleSubmit} handleMerchSubmit={handleMerchSubmit} handleFileChange={handleFileChange} handleMerchFileChange={handleMerchFileChange}
            orderSuccess={orderSuccess} merchOrderSuccess={merchOrderSuccess} receiptData={receiptData} merchReceiptData={merchReceiptData}
            maskContact={maskContact} setMaskContact={setMaskContact} maskMerchContact={maskMerchContact} setMaskMerchContact={setMaskMerchContact}
            activeDropdownId={activeDropdownId} setActiveDropdownId={setActiveDropdownId} 
            fileInputRef={fileInputRef} merchFileInputRef={merchFileInputRef} themeColor={themeColor} isSpecialEvent={isSpecialEvent} payment={currentPayment}
            paymentCheki={paymentCheki} paymentMerch={paymentMerch}
            selectedPaymentMethod={selectedPaymentMethod} setSelectedPaymentMethod={setSelectedPaymentMethod}
            turnstileToken={turnstileToken} setTurnstileToken={setTurnstileToken}
            merchTurnstileToken={merchTurnstileToken} setMerchTurnstileToken={setMerchTurnstileToken}
            copied={copied} setCopied={setCopied}
          />
        )}
      </main>

      <KineticMarquee
        size="lg"
        variant="purple"
        items={['OFFICIAL STORE', 'CHEKI & MERCH', 'LIMITED DROP', 'SECURE CHECKOUT']}
      />

      <Footer />

      <MerchDetailModal 
        selectedMerch={selectedMerch} setSelectedMerch={setSelectedMerch} activeSlide={activeSlide} setActiveSlide={setActiveSlide} 
        selectedSize={selectedSize} setSelectedSize={setSelectedSize} addToMerchCart={cartHook.addToMerchCart} 
      />
    </div>
  )
}

export default ShopPage
