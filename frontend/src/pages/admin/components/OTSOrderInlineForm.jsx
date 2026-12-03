import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Swal from 'sweetalert2'
import { FaTimes, FaPlus, FaMinus, FaCheckCircle, FaMoneyBillWave, FaQrcode, FaUsers, FaChevronUp, FaChevronDown } from 'react-icons/fa'
import api from '../../../lib/api'
import { formatMemberName } from '../../../lib/memberUtils'

const OTSOrderInlineForm = ({
  members = [],
  events = [],
  defaultEventId = '',
  onClose,
  onSuccess,
  onCartChange,
  hargaOtsPerMember = 25000,
  hargaOtsGrup = 30000
}) => {
  const validEvents = events.filter(event => {
    if (event.is_special) return false
    if (event.is_past) return false
    const months = { 'Januari': 0, 'Februari': 1, 'Maret': 2, 'April': 3, 'Mei': 4, 'Juni': 5, 'Juli': 6, 'Agustus': 7, 'September': 8, 'Oktober': 9, 'November': 10, 'Desember': 11 }
    const eventDate = new Date(event.tahun, months[event.bulan] || 0, event.tanggal)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return eventDate >= today
  })

  const resolveInitialEventId = () => {
    if (defaultEventId && events.some(e => String(e.id) === String(defaultEventId) && !e.is_special)) {
      return defaultEventId
    }
    return validEvents.length > 0 ? validEvents[0].id : ''
  }

  const [formData, setFormData] = useState({
    nama_lengkap: '',
    event_id: resolveInitialEventId(),
    payment_method: 'Cash',
    items: []
  })
  const [submitting, setSubmitting] = useState(false)
  const [cartExpanded, setCartExpanded] = useState(false)

  useEffect(() => {
    if (defaultEventId && events.some(e => String(e.id) === String(defaultEventId) && !e.is_special)) {
      setFormData(prev => (String(prev.event_id) === String(defaultEventId) ? prev : { ...prev, event_id: defaultEventId, items: [] }))
    } else if (!formData.event_id && validEvents.length > 0) {
      setFormData(prev => ({ ...prev, event_id: validEvents[0].id }))
    }
  }, [defaultEventId, events.length])

  useEffect(() => {
    if (onCartChange) {
      onCartChange(formData.items.length)
    }
  }, [formData.items.length, onCartChange])

  const selectedEvent = events.find(e => String(e.id) === String(formData.event_id))

  const activeMembersInLineup = members.filter(member => {
    if (member.hadir === false) return false
    const isGroup = member.member_id === 'group' || member.member_id === 'noize' || member.nama_panggung?.toLowerCase().includes('noize')
    if (isGroup) return true
    if (selectedEvent && selectedEvent.event_lineup && selectedEvent.event_lineup.length > 0) {
      const allowedIds = selectedEvent.event_lineup.map(l => String(l.member_id || l.members?.id || l.members?.member_id))
      const memberIdStr = String(member.id)
      const memberSlugStr = String(member.member_id || '')
      return allowedIds.includes(memberIdStr) || allowedIds.includes(memberSlugStr)
    }
    return true
  })

  const groupMember = activeMembersInLineup.find(
    m => m.member_id === 'group' || m.member_id === 'noize' || m.nama_panggung?.toLowerCase().includes('noize')
  )
  const individualMembers = activeMembersInLineup.filter(
    m => !(m.member_id === 'group' || m.member_id === 'noize' || m.nama_panggung?.toLowerCase().includes('noize'))
  )

  const addItem = (member) => {
    const isGroup = member.member_id === 'group' || member.member_id === 'noize' || member.nama_panggung?.toLowerCase().includes('noize')
    const price = parseInt(isGroup ? hargaOtsGrup : hargaOtsPerMember, 10)
    const displayName = isGroup ? 'Cheki All Member (Grup)' : `Cheki ${formatMemberName(member.nama_panggung)}`

    const existingIndex = formData.items.findIndex(item => item.member_id === member.id)
    if (existingIndex > -1) {
      const updated = [...formData.items]
      updated[existingIndex].quantity += 1
      setFormData({ ...formData, items: updated })
    } else {
      setFormData({
        ...formData,
        items: [...formData.items, { member_id: member.id, name: displayName, price, quantity: 1 }]
      })
    }
  }

  const updateQuantity = (index, delta) => {
    const updated = [...formData.items]
    const newQty = updated[index].quantity + delta
    if (newQty <= 0) {
      removeItem(index)
    } else {
      updated[index].quantity = newQty
      setFormData({ ...formData, items: updated })
    }
  }

  const removeItem = (index) => {
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.event_id) {
      Swal.fire({ icon: 'warning', title: 'Pilih Event', text: 'Silakan tentukan event terlebih dahulu.', confirmButtonColor: '#9D26FF' })
      return
    }
    if (formData.items.length === 0) {
      Swal.fire({ icon: 'warning', title: 'Belum Ada Item', text: 'Pilih minimal satu tiket cheki member.', confirmButtonColor: '#9D26FF' })
      return
    }

    setSubmitting(true)
    try {
      await api.post('/orders/ots', formData)
      Swal.fire({
        icon: 'success',
        title: 'Order OTS Berhasil!',
        text: `Order untuk ${formData.nama_lengkap} berhasil disimpan.`,
        timer: 1800,
        showConfirmButton: false
      })
      setFormData(prev => ({ ...prev, nama_lengkap: '', items: [] }))
      setCartExpanded(false)
      if (onSuccess) onSuccess()
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Gagal', text: error.response?.data?.error || error.message, confirmButtonColor: '#9D26FF' })
    } finally {
      setSubmitting(false)
    }
  }

  const totalPrice = formData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const totalQty = formData.items.reduce((sum, item) => sum + item.quantity, 0)

  const ActiveEventBadge = ({ compact = false }) => (
    <div className={`${compact ? 'px-3 py-1.5 max-w-[320px]' : 'w-full px-3.5 py-2.5'} bg-nz-hover/70 border border-[#9D26FF]/30 rounded-xl flex items-center justify-between gap-2`}>
      <span className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-nz-text truncate`}>
        {selectedEvent
          ? `${selectedEvent.nama} (${selectedEvent.tanggal} ${selectedEvent.bulan} ${selectedEvent.tahun})`
          : 'Belum ada event aktif'}
      </span>
    </div>
  )

  // Dipakai di 2 tempat (desktop sidebar & mobile expanded sheet) — hindari duplikasi JSX
  const CartItemsList = ({ className = 'max-h-48 overflow-y-auto custom-scrollbar pr-1' }) => (
    <div className={`space-y-1.5 ${className}`}>
      {formData.items.map((item, idx) => (
        <div key={idx} className="flex justify-between items-center bg-nz-surface border border-nz-border/60 px-2.5 py-1.5 rounded-lg text-xs">
          <div className="truncate max-w-[140px]">
            <div className="text-nz-text font-semibold truncate">{item.name}</div>
            <div className="text-[10px] text-nz-primary">Rp {item.price.toLocaleString('id-ID')}</div>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => updateQuantity(idx, -1)} className="w-6 h-6 flex items-center justify-center bg-nz-hover hover:bg-nz-hover text-nz-text/80 rounded">
              <FaMinus className="text-[9px]" />
            </button>
            <span className="font-bold text-nz-text text-xs px-1">{item.quantity}</span>
            <button type="button" onClick={() => updateQuantity(idx, 1)} className="w-6 h-6 flex items-center justify-center bg-nz-hover hover:bg-nz-hover text-nz-text/80 rounded">
              <FaPlus className="text-[9px]" />
            </button>
            <button type="button" onClick={() => removeItem(idx)} className="ml-1 text-red-400 hover:text-red-300 p-1" title="Hapus">
              <FaTimes className="text-xs" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )

  const MemberGrid = () => (
    <div className="bg-nz-hover/40 border border-nz-border p-4 rounded-xl flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-xs text-nz-text/80 flex items-center gap-2">
          <FaUsers className="text-nz-primary" /> Lineup member hadir ({individualMembers.length + (groupMember ? 1 : 0)})
        </h4>
        <span className="text-[11px] text-nz-muted font-mono">
          Rp {parseInt(hargaOtsPerMember, 10).toLocaleString('id-ID')} / 2-Shot
        </span>
      </div>

      <div className="space-y-3">
        {groupMember && (() => {
          const groupPrice = parseInt(hargaOtsGrup, 10)
          const selectedItem = formData.items.find(i => i.member_id === groupMember.id)
          const selectedCount = selectedItem ? selectedItem.quantity : 0

          return (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-amber-600 dark:text-amber-400/90 px-1">
                <span>Cheki spesial grup</span>
              </div>
              <button
                type="button"
                onClick={() => addItem(groupMember)}
                className={`w-full p-3 rounded-xl border transition-all text-left flex items-center justify-between relative overflow-hidden group ${
                  selectedCount > 0
                    ? 'bg-amber-500/15 border-amber-400 text-nz-text shadow-[0_0_20px_rgba(245,158,11,0.25)] ring-1 ring-amber-400/50'
                    : 'bg-gradient-to-r from-amber-500/10 via-nz-hover to-nz-hover border-amber-500/30 hover:border-amber-400/70 hover:bg-amber-500/15'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-all shrink-0 ${
                    selectedCount > 0
                      ? 'bg-amber-500 text-black border-amber-300 font-black shadow-[0_0_12px_rgba(245,158,11,0.6)]'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40 group-hover:bg-amber-500 group-hover:text-black'
                  }`}>
                    <FaUsers className="text-base" />
                  </div>
                  <div>
                    <span className="text-sm font-black text-nz-text tracking-wide">Noize (Grup)</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right hidden sm:block">
                    <span className="text-[10px] text-nz-muted block font-medium">Tarif OTS</span>
                    <span className="text-sm font-black text-amber-600 dark:text-amber-300">Rp {groupPrice.toLocaleString('id-ID')}</span>
                  </div>
                  {selectedCount > 0 ? (
                    <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-black text-xs font-black shadow-[0_0_10px_rgba(245,158,11,0.5)]">
                      {selectedCount}x
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-lg bg-nz-hover/60 border border-nz-border flex items-center justify-center text-nz-muted group-hover:text-nz-text group-hover:bg-nz-hover text-xs">
                      <FaPlus />
                    </span>
                  )}
                </div>
              </button>
            </div>
          )
        })()}

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[10px] font-bold text-nz-muted px-1">
            <span>Member</span>
            <span>Rp {parseInt(hargaOtsPerMember, 10).toLocaleString('id-ID')} / member</span>
          </div>

          {individualMembers.length === 0 ? (
            <div className="p-6 rounded-xl bg-nz-hover/60 border border-nz-border/60 text-center text-nz-muted text-xs">
              Belum ada member individual aktif yang terdaftar di lineup event ini.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {individualMembers.map((member) => {
                const price = parseInt(hargaOtsPerMember, 10)
                const selectedItem = formData.items.find(i => i.member_id === member.id)
                const selectedCount = selectedItem ? selectedItem.quantity : 0

                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => addItem(member)}
                    className={`relative p-3 rounded-xl border transition-all text-left flex flex-col justify-between min-h-[68px] group ${
                      selectedCount > 0
                        ? 'bg-nz-primary/10 border-[#9D26FF] shadow-[0_0_15px_rgba(7,145,8,0.25)] ring-1 ring-[#9D26FF]/40'
                        : 'bg-nz-hover border-nz-border hover:border-[#9D26FF]/60 hover:bg-nz-primary/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-nz-text truncate group-hover:text-nz-primary transition-colors">
                        {formatMemberName(member.nama_panggung)}
                      </span>
                      {selectedCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-nz-primary text-white text-[10px] font-black shrink-0 shadow-[0_0_8px_rgba(7,145,8,0.5)]">
                          {selectedCount}x
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-bold text-nz-primary mt-2 flex items-center justify-between">
                      <span>Rp {price.toLocaleString('id-ID')}</span>
                      <span className="text-[9px] text-nz-muted group-hover:text-nz-text/80 font-normal">+ Tambah</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    // pb-24 di mobile = ruang aman untuk floating cart bar + bottom navbar; md:pb-0 supaya tidak nambah spasi di desktop
    <div className="bg-nz-surface/95 border border-[#9D26FF]/30 rounded-2xl p-5 md:p-6 shadow-[0_12px_36px_rgba(0,0,0,0.6)] animate-fade-in relative pb-24 md:pb-6">
      {/* Header — compact 1 baris teratur di mobile (< md), 1 baris di desktop (≥ md) */}
      <div className="pb-4 mb-5 border-b border-nz-border">
        {/* Mobile Header (< md) */}
        <div className="md:hidden flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-base font-black text-nz-text truncate">Order OTS</h3>
            {totalQty > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-nz-primary/20 text-nz-primary border border-[#9D26FF]/30 text-xs font-bold font-mono shrink-0">
                {totalQty} items
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Form OTS"
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-nz-hover/60 hover:bg-nz-hover border border-nz-border text-nz-muted hover:text-nz-text transition shrink-0 active:scale-95"
            title="Tutup Form OTS"
          >
            <FaTimes className="text-sm" />
          </button>
        </div>

        {/* Desktop Header (≥ md) */}
        <div className="hidden md:flex items-center justify-between gap-4 border-b border-nz-border pb-4 mb-2">
          <div className="min-w-0">
            <h3 className="text-lg font-black text-nz-text">
              Form Order OTS <span className="text-nz-primary font-mono text-sm">(On The Spot)</span>
            </h3>
            <p className="text-xs text-nz-muted mt-0.5">
              Input pemesanan tiket 2-Shot langsung di tempat venue tanpa modal popup.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <ActiveEventBadge compact />
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-nz-hover/60 hover:bg-nz-hover border border-nz-border text-nz-muted hover:text-nz-text text-xs font-bold transition flex items-center gap-2 shrink-0"
              title="Tutup Form OTS"
            >
              <FaTimes /> Tutup Form OTS
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* ============ MOBILE: 1 kolom, member grid duluan ============ */}
        <div className="lg:hidden space-y-4">
          <div>
            <label className="block text-xs font-bold text-nz-text/80 mb-1.5">
              Event aktif
            </label>
            <ActiveEventBadge />
          </div>

          <div>
            <label className="block text-xs font-bold text-nz-text/80 mb-1.5">
              Nama pembeli / fan <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="Contoh: Kiki"
              value={formData.nama_lengkap}
              onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
              className="w-full px-3.5 py-3 bg-nz-hover border border-nz-border text-nz-text text-base rounded-xl placeholder-zinc-500 focus:border-[#9D26FF] focus:outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-nz-text/80 mb-1.5">Metode pembayaran</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, payment_method: 'Cash' })}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs border flex items-center justify-center gap-2 transition-all ${
                  formData.payment_method === 'Cash' ? 'bg-nz-primary text-white border-[#9D26FF] shadow-[0_0_12px_rgba(7,145,8,0.4)]' : 'bg-nz-hover text-nz-muted border-nz-border hover:border-nz-border'
                }`}
              >
                <FaMoneyBillWave /> Cash
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, payment_method: 'QR' })}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs border flex items-center justify-center gap-2 transition-all ${
                  formData.payment_method === 'QR' ? 'bg-nz-primary text-white border-[#9D26FF] shadow-[0_0_12px_rgba(7,145,8,0.4)]' : 'bg-nz-hover text-nz-muted border-nz-border hover:border-nz-border'
                }`}
              >
                <FaQrcode /> QRIS
              </button>
            </div>
          </div>

          <MemberGrid />
        </div>

        {/* ============ DESKTOP: 2 kolom (kiri: detail pesanan + bayar + simpan, kanan: nama + lineup) ============ */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-6 items-stretch">
          {/* KIRI: Detail Pesanan + Metode Pembayaran + Total & Simpan */}
          <div className="lg:col-span-5 flex flex-col gap-4 min-h-0">
            <div className="bg-nz-hover border border-nz-border p-4 rounded-xl flex-1 flex flex-col min-h-0">
              <div className="flex justify-between items-center text-xs font-bold text-nz-text/80 shrink-0">
                <span>Detail Pesanan ({totalQty} tiket)</span>
                {formData.items.length > 0 && (
                  <button type="button" onClick={() => setFormData({ ...formData, items: [] })} className="text-[10px] text-red-500 dark:text-red-400 hover:underline font-semibold">
                    Kosongkan
                  </button>
                )}
              </div>

              <div className="flex-1 min-h-0 max-h-[24vh] overflow-y-auto custom-scrollbar mt-3 pr-1">
                {formData.items.length === 0 ? (
                  <p className="text-[11px] text-nz-muted py-4 text-center">Pilih member di sebelah kanan untuk menambahkan tiket</p>
                ) : (
                  <CartItemsList className="" />
                )}
              </div>
            </div>

            <div className="shrink-0">
              <label className="block text-xs font-bold text-nz-text/80 mb-1.5">Metode pembayaran</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payment_method: 'Cash' })}
                  className={`py-2.5 px-3 rounded-xl font-bold text-xs border flex items-center justify-center gap-2 transition-all ${
                    formData.payment_method === 'Cash' ? 'bg-nz-primary text-white border-[#9D26FF] shadow-[0_0_12px_rgba(7,145,8,0.4)]' : 'bg-nz-hover text-nz-muted border-nz-border hover:border-nz-primary/40 hover:text-nz-text'
                  }`}
                >
                  <FaMoneyBillWave /> Cash
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payment_method: 'QR' })}
                  className={`py-2.5 px-3 rounded-xl font-bold text-xs border flex items-center justify-center gap-2 transition-all ${
                    formData.payment_method === 'QR' ? 'bg-nz-primary text-white border-[#9D26FF] shadow-[0_0_12px_rgba(7,145,8,0.4)]' : 'bg-nz-hover text-nz-muted border-nz-border hover:border-nz-primary/40 hover:text-nz-text'
                  }`}
                >
                  <FaQrcode /> QRIS
                </button>
              </div>
            </div>

            <div className="border-t border-nz-border pt-3 space-y-3 shrink-0">
              <div className="flex justify-between items-center">
                <span className="text-xs text-nz-muted">Total Tagihan:</span>
                <span className="text-base font-black text-nz-primary">Rp {totalPrice.toLocaleString('id-ID')}</span>
              </div>

              <button
                type="submit"
                disabled={submitting || formData.items.length === 0 || !selectedEvent}
                className="w-full py-3 bg-nz-primary hover:bg-nz-primary-hover text-white rounded-xl text-xs font-bold transition shadow-[0_0_15px_rgba(157,38,255,0.3)] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <FaCheckCircle />
                {submitting ? 'Menyimpan...' : 'Simpan Order OTS'}
              </button>
            </div>
          </div>

          {/* KANAN: Nama Pembeli + Lineup Member */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold text-nz-text/80 mb-1.5">
                Nama pembeli / fan <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: Kiki"
                value={formData.nama_lengkap}
                onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-nz-hover border border-nz-border text-nz-text text-sm rounded-xl placeholder-zinc-500 focus:border-[#9D26FF] focus:outline-none transition"
                required
              />
            </div>

            <MemberGrid />
          </div>
        </div>
      </form>

      {/* ============ MOBILE: floating cart bar + bottom sheet popup ============ */}
      {formData.items.length > 0 && (
        <div className="lg:hidden">
          <AnimatePresence>
            {cartExpanded && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setCartExpanded(false)}
                  className="fixed inset-0 z-40 bg-black/65"
                />
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                  className="fixed bottom-0 left-0 right-0 z-50 bg-nz-surface border-t border-x border-nz-border rounded-t-3xl px-4 pt-3 pb-5 shadow-2xl space-y-3"
                >
                  <div className="w-10 h-1 bg-nz-border rounded-full mx-auto" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-nz-text">
                      Detail Pesanan ({totalQty} tiket)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, items: [] })}
                        className="text-[11px] text-red-500 dark:text-red-400 hover:underline font-semibold px-2 py-1"
                      >
                        Kosongkan
                      </button>
                      <button
                        type="button"
                        onClick={() => setCartExpanded(false)}
                        aria-label="Tutup detail pesanan"
                        className="w-7 h-7 rounded-lg bg-nz-hover border border-nz-border flex items-center justify-center text-nz-muted hover:text-nz-text"
                      >
                        <FaTimes className="text-xs" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-[42vh] overflow-y-auto custom-scrollbar pr-1">
                    <CartItemsList className="" />
                  </div>

                  <div className="border-t border-nz-border pt-3 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-nz-muted">Total Tagihan:</span>
                      <span className="text-base font-black text-nz-primary">Rp {totalPrice.toLocaleString('id-ID')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { setCartExpanded(false); handleSubmit(e) }}
                      disabled={submitting || formData.items.length === 0 || !selectedEvent}
                      className="w-full py-3 bg-nz-primary hover:bg-nz-primary-hover text-white rounded-xl text-xs font-bold transition shadow-[0_0_15px_rgba(157,38,255,0.3)] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <FaCheckCircle />
                      {submitting ? 'Menyimpan...' : 'Simpan Order OTS'}
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Bar ringkas — flush bottom-0 saat popup tertutup */}
          {!cartExpanded && (
            <div className="fixed bottom-0 left-0 right-0 z-40">
              <button
                type="button"
                onClick={() => setCartExpanded(true)}
                className="w-full bg-nz-surface border-t border-nz-border px-4 py-3 flex items-center justify-between shadow-[0_-4px_24px_rgba(0,0,0,0.35)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.6)] rounded-t-2xl"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="w-7 h-7 rounded-lg bg-nz-hover border border-nz-border flex items-center justify-center text-nz-muted">
                    <FaChevronUp className="text-xs" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-nz-text">{totalQty} tiket · Rp {totalPrice.toLocaleString('id-ID')}</div>
                    <div className="text-[10px] text-nz-muted">Tap untuk detail pesanan</div>
                  </div>
                </div>
                <span
                  onClick={(e) => {
                    e.stopPropagation()
                    if (selectedEvent && !submitting) handleSubmit(e)
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-95 ${
                    submitting || !selectedEvent
                      ? 'bg-nz-primary/40 text-white cursor-not-allowed'
                      : 'bg-nz-primary hover:bg-nz-primary-hover text-white shadow-[0_0_12px_rgba(157,38,255,0.35)]'
                  }`}
                >
                  <FaCheckCircle />
                  {submitting ? 'Menyimpan...' : 'Simpan'}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default OTSOrderInlineForm
