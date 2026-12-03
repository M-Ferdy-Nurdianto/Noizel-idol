import React, { useState, useEffect, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaFilePdf, FaFileExcel, FaCalendarAlt, FaTicketAlt, FaLayerGroup, FaTimes, FaCheck, FaDownload, FaSlidersH, FaChevronDown, FaChevronUp, FaUndo } from 'react-icons/fa'
import CustomSelect from '../pages/admin/components/CustomSelect'

const DEFAULT_SALARY_CONFIG = {
  includeSalary: true,
  // 1. Event Fee (Dari EO / Penyelenggara)
  eventFeeGross: 850000,       // Fee event dari EO (default 850k, bisa nego)
  eventStaffCut: 100000,       // Potongan transport/honor staff event (100k)
  eventMgmtPercent: 40,        // Persentase manajemen (40%, sisa 60% untuk member)
  
  // 2. Pembagian Cheki (SOP Resmi)
  feePoMember: 10000,          // Fee PO member (10k)
  feePoMode: 'nominal',        // 'nominal' | 'percent'
  feeOtsMember: 15000,         // Fee OTS member (15k)
  feeOtsMode: 'nominal',
  modalFilm: 15000,            // Modal film/kertas per lembar (15k)
  modalFilmMode: 'nominal',
  honorStaff: 2000,            // Cut staff on duty per lembar (2k)
  honorStaffMode: 'nominal',
  groupPoPool: 15000,          // Pool cheki group PO (15k)
  groupPoMode: 'nominal',
  groupOtsPool: 20000,         // Pool cheki group OTS (20k)
  groupOtsMode: 'nominal'
}

const STORAGE_KEY = 'noize_salary_config'

const ExportModal = memo(({ isOpen, onClose, onExport, events = [], currentEventId = 'all' }) => {
  const [format, setFormat] = useState('excel') // 'excel' | 'pdf'
  const [scope, setScope] = useState('current') // 'current' | 'event' | 'month'
  const [selectedEventId, setSelectedEventId] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)) // YYYY-MM
  const [showConfig, setShowConfig] = useState(true)

  // Salary / Financial config state
  const [financialConfig, setFinancialConfig] = useState(DEFAULT_SALARY_CONFIG)

  // Load saved config on open
  useEffect(() => {
    if (isOpen) {
      setFormat('excel')
      if (currentEventId && currentEventId !== 'all') {
        setSelectedEventId(currentEventId)
        setScope('event')
      } else {
        setScope('current')
        if (events.length > 0) setSelectedEventId(events[0].id)
      }

      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
          const parsed = JSON.parse(saved)
          setFinancialConfig(prev => ({ ...prev, ...parsed }))
        }
      } catch (err) {
        console.warn('Could not load saved salary config', err)
      }
    }
  }, [isOpen, events, currentEventId])

  const updateConfig = (key, value) => {
    setFinancialConfig(prev => {
      const next = { ...prev, [key]: value }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch (_) {}
      return next
    })
  }

  const resetConfig = () => {
    setFinancialConfig(DEFAULT_SALARY_CONFIG)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SALARY_CONFIG))
    } catch (_) {}
  }

  const handleExport = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(financialConfig))
    } catch (_) {}

    const activeEventId = selectedEventId || (events.length > 0 ? events[0].id : null)

    const exportData = {
      format,
      scope,
      value: scope === 'event' ? activeEventId : scope === 'month' ? selectedMonth : null,
      financialConfig
    }
    onExport(exportData)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative bg-nz-surface border border-nz-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden text-nz-text z-10"
          >
            {/* Header */}
            <div className="bg-nz-surface px-6 py-4 border-b border-nz-border flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-bold text-nz-text uppercase tracking-wider flex items-center gap-2">
                  <FaDownload className="text-nz-primary" />
                  Export Data Order & Laporan
                </h3>
                <p className="text-[11px] text-nz-muted">Unduh laporan dalam format Excel atau PDF dengan skema fleksibel</p>
              </div>
              <button
                onClick={onClose}
                className="text-nz-muted hover:text-nz-text p-1 rounded-lg hover:bg-nz-hover transition-colors"
                title="Tutup"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
              {/* 1. Format Selection */}
              <div>
                <label className="text-xs font-bold text-nz-text/80 uppercase tracking-wider mb-2.5 block">
                  1. Pilih Format File
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormat('excel')}
                    className={`relative p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                      format === 'excel'
                        ? 'border-[#9D26FF] bg-nz-primary/15 text-nz-cyan shadow-[0_0_15px_rgba(157,38,255,0.25)]'
                        : 'border-nz-border bg-nz-surface text-nz-muted hover:border-nz-primary/40 hover:text-nz-text'
                    }`}
                  >
                    <FaFileExcel className="text-2xl" />
                    <span className="font-bold text-xs">Excel (.xlsx)</span>
                    {format === 'excel' && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-nz-primary flex items-center justify-center text-[10px] text-white">
                        <FaCheck size={8} />
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormat('pdf')}
                    className={`relative p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                      format === 'pdf'
                        ? 'border-[#9D26FF] bg-nz-primary/15 text-nz-primary shadow-[0_0_15px_rgba(157,38,255,0.25)]'
                        : 'border-nz-border bg-nz-surface text-nz-muted hover:border-nz-primary/40 hover:text-nz-text'
                    }`}
                  >
                    <FaFilePdf className="text-2xl" />
                    <span className="font-bold text-xs">PDF Document</span>
                    {format === 'pdf' && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-nz-primary flex items-center justify-center text-[10px] text-white">
                        <FaCheck size={8} />
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* 2. Scope Selection */}
              <div>
                <label className="text-xs font-bold text-nz-text/80 uppercase tracking-wider mb-2.5 block">
                  2. Cakupan Data
                </label>
                <div className="space-y-2.5">
                  {/* Current Filter */}
                  <label
                    className={`flex items-center p-3 rounded-xl border cursor-pointer transition-all ${
                      scope === 'current'
                        ? 'border-[#9D26FF] bg-nz-primary/10 text-nz-text'
                        : 'border-nz-border bg-nz-surface text-nz-text/80 hover:border-nz-border'
                    }`}
                  >
                    <input
                      type="radio"
                      name="scope"
                      checked={scope === 'current'}
                      onChange={() => setScope('current')}
                      className="w-4 h-4 accent-[#9D26FF] cursor-pointer"
                    />
                    <div className="ml-3 flex items-center gap-2.5 text-xs font-semibold">
                      <FaLayerGroup className={scope === 'current' ? 'text-nz-cyan' : 'text-nz-muted'} />
                      <span>Sesuai Filter di Layar (Data Saat Ini)</span>
                    </div>
                  </label>

                  {/* By Event */}
                  <div
                    className={`rounded-xl border transition-all overflow-hidden ${
                      scope === 'event'
                        ? 'border-[#9D26FF] bg-nz-primary/10'
                        : 'border-nz-border bg-nz-surface hover:border-nz-border'
                    }`}
                  >
                    <label className="flex items-center p-3 cursor-pointer">
                      <input
                        type="radio"
                        name="scope"
                        checked={scope === 'event'}
                        onChange={() => setScope('event')}
                        className="w-4 h-4 accent-[#9D26FF] cursor-pointer"
                      />
                      <div className="ml-3 flex items-center gap-2.5 text-xs font-semibold text-zinc-200">
                        <FaTicketAlt className={scope === 'event' ? 'text-nz-cyan' : 'text-nz-muted'} />
                        <span>Per Event Spesifik</span>
                      </div>
                    </label>

                    {scope === 'event' && (
                      <div className="px-3 pb-3 pt-0">
                        <CustomSelect
                          options={events.map((ev) => ({
                            value: ev.id,
                            label: `${ev.nama} (${ev.tanggal} ${ev.bulan} ${ev.tahun})`
                          }))}
                          value={selectedEventId}
                          onChange={(e) => setSelectedEventId(e.target.value)}
                          placeholder="Pilih Event"
                          variant="form"
                        />
                      </div>
                    )}
                  </div>

                  {/* By Month */}
                  <div
                    className={`rounded-xl border transition-all overflow-hidden ${
                      scope === 'month'
                        ? 'border-[#9D26FF] bg-nz-primary/10'
                        : 'border-nz-border bg-nz-surface hover:border-nz-border'
                    }`}
                  >
                    <label className="flex items-center p-3 cursor-pointer">
                      <input
                        type="radio"
                        name="scope"
                        checked={scope === 'month'}
                        onChange={() => setScope('month')}
                        className="w-4 h-4 accent-[#9D26FF] cursor-pointer"
                      />
                      <div className="ml-3 flex items-center gap-2.5 text-xs font-semibold text-zinc-200">
                        <FaCalendarAlt className={scope === 'month' ? 'text-nz-cyan' : 'text-nz-muted'} />
                        <span>Per Bulan Transaksi</span>
                      </div>
                    </label>

                    {scope === 'month' && (
                      <div className="px-3 pb-3 pt-0">
                        <input
                          type="month"
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(e.target.value)}
                          className="w-full bg-nz-hover border border-nz-border rounded-lg px-3 py-2 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. Salary & Deductions Configuration */}
              <div className="rounded-xl border border-nz-border bg-nz-surface overflow-hidden">
                <div className="p-4 flex items-center justify-between border-b border-nz-border/60">
                  <div className="flex items-center gap-2.5">
                    <FaSlidersH className="text-nz-primary" />
                    <div>
                      <h4 className="text-xs font-bold text-nz-text uppercase tracking-wider">
                        3. Skema Gaji & Potongan Cheki
                      </h4>
                      <p className="text-[10px] text-nz-muted">Atur nominal atau persentase fee member & kas</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowConfig(!showConfig)}
                    className="p-1.5 rounded-lg text-nz-muted hover:text-nz-text hover:bg-nz-hover/60 transition-colors"
                  >
                    {showConfig ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                  </button>
                </div>

                {showConfig && (
                  <div className="p-4 space-y-4">
                    {/* Toggle Include Salary */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-nz-hover border border-nz-border/60">
                      <div>
                        <span className="text-xs font-semibold text-nz-text block">Hitung Rincian Gaji & Pembagian</span>
                        <span className="text-[10px] text-nz-muted">
                          {financialConfig.includeSalary
                            ? 'Menampilkan tabel bagi hasil, kas, dan fee talent di laporan'
                            : 'Hanya mencetak rekap penjualan, omset, dan detail pesanan'}
                        </span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={financialConfig.includeSalary}
                          onChange={(e) => updateConfig('includeSalary', e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-10 h-5 bg-nz-hover peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-nz-primary"></div>
                      </label>
                    </div>

                    {financialConfig.includeSalary && (
                      <div className="space-y-4 pt-1">
                        {/* A. EVENT FEE & HONOR EO */}
                        <div className="bg-nz-hover p-3.5 rounded-xl border border-nz-border/60 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-xs font-bold text-nz-primary uppercase tracking-wider block">
                                A. Fee Event / Penampilan (Dari EO)
                              </span>
                              <span className="text-[10px] text-nz-muted">
                                Fee tampil grup, dipotong staff, lalu dibagi manajemen & member
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {/* Gross Event Fee */}
                            <div>
                              <label className="text-[10px] font-semibold text-nz-text/80 block mb-1">
                                Event Fee dari EO
                              </label>
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-nz-muted font-bold">Rp</span>
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.eventFeeGross}
                                  onChange={(e) => updateConfig('eventFeeGross', Number(e.target.value))}
                                  placeholder="850000"
                                  className="w-full bg-nz-surface border border-nz-border rounded-lg pl-8 pr-2 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                              </div>
                              <span className="text-[9px] text-nz-muted mt-0.5 block">Default 850k (bisa nego)</span>
                            </div>

                            {/* Potongan Staff Event */}
                            <div>
                              <label className="text-[10px] font-semibold text-nz-text/80 block mb-1">
                                Potong Staff Event
                              </label>
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-nz-muted font-bold">Rp</span>
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.eventStaffCut}
                                  onChange={(e) => updateConfig('eventStaffCut', Number(e.target.value))}
                                  placeholder="100000"
                                  className="w-full bg-nz-surface border border-nz-border rounded-lg pl-8 pr-2 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                              </div>
                              <span className="text-[9px] text-nz-muted mt-0.5 block">Potongan flat staff (100k)</span>
                            </div>

                            {/* Potongan Manajemen */}
                            <div>
                              <label className="text-[10px] font-semibold text-nz-text/80 block mb-1">
                                Cut Manajemen
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={financialConfig.eventMgmtPercent}
                                  onChange={(e) => updateConfig('eventMgmtPercent', Number(e.target.value))}
                                  placeholder="40"
                                  className="w-full bg-nz-surface border border-nz-border rounded-lg pl-3 pr-7 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-nz-muted font-bold">%</span>
                              </div>
                              <span className="text-[9px] text-nz-muted mt-0.5 block">Sisa {100 - (financialConfig.eventMgmtPercent || 0)}% gaji member</span>
                            </div>
                          </div>

                          {/* Live preview banner */}
                          {(() => {
                            const gross = Number(financialConfig.eventFeeGross || 0)
                            const staff = Number(financialConfig.eventStaffCut || 0)
                            const mgmtPct = Number(financialConfig.eventMgmtPercent || 40)
                            const net = Math.max(0, gross - staff)
                            const mgmt = Math.round(net * (mgmtPct / 100))
                            const memberPool = net - mgmt
                            return (
                              <div className="p-2.5 rounded-lg bg-nz-surface border border-nz-border/60 text-[10.5px] leading-relaxed text-nz-text/80">
                                <span className="text-nz-muted">Simulasi: </span>
                                Fee Rp {gross.toLocaleString('id-ID')} - Staff Rp {staff.toLocaleString('id-ID')} = <span className="font-semibold text-nz-text">Rp {net.toLocaleString('id-ID')}</span>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px]">
                                  <span className="px-1.5 py-0.5 rounded bg-nz-primary/20 text-nz-cyan font-semibold">
                                    Manajemen ({mgmtPct}%): Rp {mgmt.toLocaleString('id-ID')}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">
                                    Gaji Member ({100 - mgmtPct}%): Rp {memberPool.toLocaleString('id-ID')} (dibagi rata)
                                  </span>
                                </div>
                              </div>
                            )
                          })()}
                        </div>

                        {/* B. PEMBAGIAN CHEKI (SOP RESMI) */}
                        <div className="bg-nz-hover p-3.5 rounded-xl border border-nz-border/60 space-y-3">
                          <div>
                            <span className="text-xs font-bold text-nz-primary uppercase tracking-wider block">
                              B. Pembagian Penjualan Cheki / Polaroid
                            </span>
                            <span className="text-[10px] text-nz-muted">
                              SOP resmi pembagian per lembar PO & OTS
                            </span>
                          </div>

                          {/* Member Fee (PO & OTS) */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Fee PO Member */}
                            <div className="bg-nz-surface p-3 rounded-lg border border-nz-border/60">
                              <label className="text-[11px] font-semibold text-nz-text/80 block mb-1.5">
                                Fee Member PO (Single)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.feePoMember}
                                  onChange={(e) => updateConfig('feePoMember', Number(e.target.value))}
                                  className="w-full bg-nz-hover border border-nz-border rounded-lg px-2.5 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                                <div className="flex rounded-lg overflow-hidden border border-nz-border shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('feePoMode', 'nominal')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.feePoMode === 'nominal'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    Rp
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('feePoMode', 'percent')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.feePoMode === 'percent'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    %
                                  </button>
                                </div>
                              </div>
                              <span className="text-[9px] text-nz-muted mt-1 block">SOP: 10k per lembar</span>
                            </div>

                            {/* Fee OTS Member */}
                            <div className="bg-nz-surface p-3 rounded-lg border border-nz-border/60">
                              <label className="text-[11px] font-semibold text-nz-text/80 block mb-1.5">
                                Fee Member OTS (Single)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.feeOtsMember}
                                  onChange={(e) => updateConfig('feeOtsMember', Number(e.target.value))}
                                  className="w-full bg-nz-hover border border-nz-border rounded-lg px-2.5 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                                <div className="flex rounded-lg overflow-hidden border border-nz-border shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('feeOtsMode', 'nominal')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.feeOtsMode === 'nominal'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    Rp
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('feeOtsMode', 'percent')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.feeOtsMode === 'percent'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    %
                                  </button>
                                </div>
                              </div>
                              <span className="text-[9px] text-nz-muted mt-1 block">SOP: 15k per lembar</span>
                            </div>
                          </div>

                          {/* Potongan Operasional (Film & Staff) */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Modal Film */}
                            <div className="bg-nz-surface p-3 rounded-lg border border-nz-border/60">
                              <label className="text-[11px] font-semibold text-nz-text/80 block mb-1.5">
                                Modal Film / Kertas (per lbr)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.modalFilm}
                                  onChange={(e) => updateConfig('modalFilm', Number(e.target.value))}
                                  className="w-full bg-nz-hover border border-nz-border rounded-lg px-2.5 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                                <div className="flex rounded-lg overflow-hidden border border-nz-border shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('modalFilmMode', 'nominal')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.modalFilmMode === 'nominal'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    Rp
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('modalFilmMode', 'percent')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.modalFilmMode === 'percent'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    %
                                  </button>
                                </div>
                              </div>
                              <span className="text-[9px] text-nz-muted mt-1 block">SOP: 15k per lembar</span>
                            </div>

                            {/* Honor Staff */}
                            <div className="bg-nz-surface p-3 rounded-lg border border-nz-border/60">
                              <label className="text-[11px] font-semibold text-nz-text/80 block mb-1.5">
                                Cut Staff On Duty (per lbr)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.honorStaff}
                                  onChange={(e) => updateConfig('honorStaff', Number(e.target.value))}
                                  className="w-full bg-nz-hover border border-nz-border rounded-lg px-2.5 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                                <div className="flex rounded-lg overflow-hidden border border-nz-border shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('honorStaffMode', 'nominal')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.honorStaffMode === 'nominal'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    Rp
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('honorStaffMode', 'percent')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.honorStaffMode === 'percent'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    %
                                  </button>
                                </div>
                              </div>
                              <span className="text-[9px] text-nz-muted mt-1 block">SOP: 2k per lembar</span>
                            </div>
                          </div>

                          {/* Pool Cheki Group (PO & OTS) */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Pool PO Group */}
                            <div className="bg-nz-surface p-3 rounded-lg border border-nz-border/60">
                              <label className="text-[11px] font-semibold text-nz-text/80 block mb-1.5">
                                Pool Member Cheki Group PO (per lbr)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.groupPoPool}
                                  onChange={(e) => updateConfig('groupPoPool', Number(e.target.value))}
                                  className="w-full bg-nz-hover border border-nz-border rounded-lg px-2.5 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                                <div className="flex rounded-lg overflow-hidden border border-nz-border shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('groupPoMode', 'nominal')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.groupPoMode === 'nominal'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    Rp
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('groupPoMode', 'percent')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.groupPoMode === 'percent'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    %
                                  </button>
                                </div>
                              </div>
                              <span className="text-[9px] text-nz-muted mt-1 block">SOP: 15k dibagi rata member</span>
                            </div>

                            {/* Pool OTS Group */}
                            <div className="bg-nz-surface p-3 rounded-lg border border-nz-border/60">
                              <label className="text-[11px] font-semibold text-nz-text/80 block mb-1.5">
                                Pool Member Cheki Group OTS (per lbr)
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  value={financialConfig.groupOtsPool}
                                  onChange={(e) => updateConfig('groupOtsPool', Number(e.target.value))}
                                  className="w-full bg-nz-hover border border-nz-border rounded-lg px-2.5 py-1.5 text-xs text-nz-text focus:border-[#9D26FF] focus:outline-none font-mono"
                                />
                                <div className="flex rounded-lg overflow-hidden border border-nz-border shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('groupOtsMode', 'nominal')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.groupOtsMode === 'nominal'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    Rp
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateConfig('groupOtsMode', 'percent')}
                                    className={`px-2 py-1 text-[10px] font-bold ${
                                      financialConfig.groupOtsMode === 'percent'
                                        ? 'bg-nz-primary text-white'
                                        : 'bg-nz-hover text-nz-muted hover:text-nz-text'
                                    }`}
                                  >
                                    %
                                  </button>
                                </div>
                              </div>
                              <span className="text-[9px] text-nz-muted mt-1 block">SOP: 20k dibagi rata all member</span>
                            </div>
                          </div>
                        </div>

                        {/* Reset button */}
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={resetConfig}
                            className="text-[11px] text-nz-muted hover:text-nz-text flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-nz-hover/60 transition-colors"
                          >
                            <FaUndo size={10} /> Reset Skema Default
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-nz-surface flex items-center justify-between border-t border-nz-border shrink-0">
              <span className="text-[11px] text-nz-muted">
                {format === 'pdf' ? 'Dokumen PDF siap cetak' : 'File spreadsheet XLSX'}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-nz-muted hover:text-nz-text hover:bg-nz-hover/60 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white shadow-lg transition-all flex items-center gap-2 active:scale-95 bg-nz-primary hover:bg-nz-primary-hover shadow-[#9D26FF]/30"
                >
                  <FaDownload size={12} /> Unduh {format === 'excel' ? 'Excel' : 'PDF'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
})

export default ExportModal


