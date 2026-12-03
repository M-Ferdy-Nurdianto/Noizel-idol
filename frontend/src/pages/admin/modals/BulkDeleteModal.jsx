import React, { useState } from 'react'
import Swal from 'sweetalert2'
import { FaTimes, FaTrash } from 'react-icons/fa'
import CustomSelect from '../components/CustomSelect'

const BulkDeleteModal = ({ events, onClose, onConfirm }) => {
  const [deleteType, setDeleteType] = useState('all')
  const [selectedEventId, setSelectedEventId] = useState('')
  const [weeks, setWeeks] = useState(1)
  const [months, setMonths] = useState(1)

  const handleSubmit = () => {
    let confirmText = ''
    let params = {}

    switch (deleteType) {
      case 'all':
        confirmText = 'Hapus SEMUA data (Reset 0)? Tindakan ini akan menghapus seluruh data Event, Order Cheki/Tiket, Order Merch, DAN seluruh foto bukti bayar di Supabase Storage secara permanen!'
        break
      case 'event':
        if (!selectedEventId) {
          Swal.fire('Error', 'Pilih event terlebih dahulu', 'error')
          return
        }
        const event = events.find(e => e.id === selectedEventId)
        confirmText = `Hapus semua data pembelian dari event "${event?.nama}"? Seluruh order terkait dan file foto bukti bayar di Supabase Storage akan dihapus bersih!`
        params = { eventId: selectedEventId }
        break
      case 'weeks':
        confirmText = `Hapus data pembelian ${weeks} minggu terakhir?`
        params = { weeks }
        break
      case 'months':
        confirmText = `Hapus data pembelian ${months} bulan terakhir?`
        params = { months }
        break
    }

    Swal.fire({
      title: 'Konfirmasi Hapus',
      text: confirmText,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    }).then((result) => {
      if (result.isConfirmed) {
        onConfirm(deleteType, params)
      }
    })
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-nz-surface border border-nz-border text-nz-text rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl">
        <div className="sticky top-0 bg-nz-surface border-b border-nz-border p-5 z-10">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-bold text-nz-text uppercase tracking-wider">Hapus Data Pembelian</h2>
            <button onClick={onClose} className="text-nz-muted hover:text-nz-text p-1 transition-colors">
              <FaTimes size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
            <p className="text-red-300 text-xs leading-relaxed font-medium">
              <strong className="text-red-400 font-bold">Perhatian:</strong> Data yang dihapus tidak bisa dikembalikan setelah dikonfirmasi!
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-nz-text/80 uppercase tracking-wider mb-1.5">
              Pilih Opsi Penghapusan
            </label>
            <CustomSelect
              options={[
                { value: 'all', label: 'Hapus Semua Data (Event, Order, Merch & Bukti Bayar)' },
                { value: 'event', label: 'Hapus Per Event' },
                { value: 'weeks', label: 'Hapus Per Minggu' },
                { value: 'months', label: 'Hapus Per Bulan' }
              ]}
              value={deleteType}
              onChange={(e) => setDeleteType(e.target.value)}
              variant="form"
            />
          </div>

          {deleteType === 'event' && (
            <div>
              <label className="block text-xs font-bold text-nz-text/80 uppercase tracking-wider mb-1.5">
                Pilih Event
              </label>
              <CustomSelect
                options={events.map((event) => ({
                  value: event.id,
                  label: `${event.nama} - ${event.bulan} ${event.tahun}`
                }))}
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                placeholder="-- Pilih Event --"
                variant="form"
              />
            </div>
          )}

          {deleteType === 'weeks' && (
            <div>
              <label className="block text-xs font-bold text-nz-text/80 uppercase tracking-wider mb-1.5">
                Jumlah Minggu Terakhir
              </label>
              <input
                type="number"
                min="1"
                max="52"
                value={weeks}
                onChange={(e) => setWeeks(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 bg-nz-hover border border-nz-border text-nz-text text-xs rounded-xl focus:border-red-500 focus:outline-none"
              />
              <p className="text-[11px] text-nz-muted mt-1">
                Akan menghapus data {weeks} minggu terakhir
              </p>
            </div>
          )}

          {deleteType === 'months' && (
            <div>
              <label className="block text-xs font-bold text-nz-text/80 uppercase tracking-wider mb-1.5">
                Jumlah Bulan Terakhir
              </label>
              <input
                type="number"
                min="1"
                max="12"
                value={months}
                onChange={(e) => setMonths(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 bg-nz-hover border border-nz-border text-nz-text text-xs rounded-xl focus:border-red-500 focus:outline-none"
              />
              <p className="text-[11px] text-nz-muted mt-1">
                Akan menghapus data {months} bulan terakhir
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-nz-border justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-nz-hover text-nz-text/80 rounded-xl font-bold text-xs hover:bg-nz-hover transition-all"
            >
              Batal
            </button>
            <button
              onClick={handleSubmit}
              className="px-5 py-2.5 bg-red-600 text-white rounded-xl font-bold text-xs hover:bg-red-700 flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(220,38,38,0.3)]"
            >
              <FaTrash /> Hapus Data
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BulkDeleteModal
