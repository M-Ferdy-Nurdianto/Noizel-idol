import React from 'react'
import { FaEye, FaEdit, FaTrash, FaImage, FaFileAlt, FaSpinner } from 'react-icons/fa'
import CustomSelect from './CustomSelect'
import Skeleton from '../../../components/Skeleton'

// â”€â”€─ Table Skeleton Placeholder Rows â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€─
const TableSkeletonRow = () => (
  <tr className="border-b border-nz-border/60 animate-pulse">
    <td className="px-4 py-3.5">
      <Skeleton className="h-4 w-20 rounded" />
      <Skeleton className="h-2.5 w-12 rounded mt-1.5" />
    </td>
    <td className="px-4 py-3.5">
      <Skeleton className="h-4 w-28 rounded" />
      <Skeleton className="h-2.5 w-16 rounded mt-1.5" />
    </td>
    <td className="px-4 py-3.5">
      <Skeleton className="h-4 w-24 rounded" />
    </td>
    <td className="px-4 py-3.5">
      <Skeleton className="h-3.5 w-32 rounded mb-1" />
      <Skeleton className="h-3 w-20 rounded" />
    </td>
    <td className="px-4 py-3.5">
      <Skeleton className="h-6 w-20 rounded-lg" />
    </td>
    <td className="px-4 py-3.5">
      <Skeleton className="h-4 w-20 rounded" />
    </td>
    <td className="px-4 py-3.5">
      <Skeleton className="h-7 w-28 rounded-lg" />
    </td>
    <td className="px-4 py-3.5">
      <Skeleton className="h-3.5 w-16 rounded" />
    </td>
    <td className="px-4 py-3.5">
      <div className="flex items-center justify-center gap-1.5">
        <Skeleton className="w-8 h-8 rounded-lg" />
        <Skeleton className="w-8 h-8 rounded-lg" />
      </div>
    </td>
  </tr>
)

const CardSkeleton = () => (
  <div className="bg-nz-surface border border-nz-border rounded-2xl p-4 shadow-lg space-y-3 animate-pulse">
    <div className="flex items-start justify-between gap-2">
      <div className="space-y-1.5">
        <Skeleton className="h-3.5 w-20 rounded" />
        <Skeleton className="h-4 w-32 rounded" />
        <Skeleton className="h-3 w-24 rounded" />
      </div>
      <Skeleton className="h-6 w-16 rounded-lg" />
    </div>
    <Skeleton className="h-12 w-full rounded-xl" />
    <div className="flex items-center justify-between pt-1">
      <Skeleton className="h-4 w-20 rounded" />
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <Skeleton className="w-8 h-8 rounded-lg" />
      </div>
    </div>
  </div>
)

// â”€â”€─ Status badge helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€─
const StatusBadge = ({ status }) => {
  const map = {
    pending:   { label: 'Unchecked', cls: 'status-unchecked bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' },
    checked:   { label: 'Checked',   cls: 'status-checked bg-cyan-500/15 text-nz-cyan border-cyan-500/30' },
    completed: { label: 'Completed', cls: 'status-completed bg-nz-primary/15 text-nz-primary border-[#9D26FF]/30' },
  }
  const s = map[status] || { label: status, cls: 'bg-nz-hover text-nz-text/80 border-nz-border' }
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${s.cls}`}>
      {s.label}
    </span>
  )
}

// â”€â”€─ Order Events Helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const getOrderEvents = (order, events = []) => {
  if (order.is_merch) return []
  const eventMap = new Map()

  if (order.order_items?.length > 0) {
    order.order_items.forEach(item => {
      const evId = item.event_id || order.event_id
      if (evId && !eventMap.has(String(evId))) {
        const found = events.find(e => String(e.id) === String(evId))
        if (found) {
          eventMap.set(String(evId), found)
        } else if (order.events && String(order.events.id) === String(evId)) {
          eventMap.set(String(evId), order.events)
        }
      }
    })
  }

  if (eventMap.size === 0) {
    if (order.events) {
      eventMap.set(String(order.events.id || order.event_id || 'default'), order.events)
    } else if (order.event_id) {
      const found = events.find(e => String(e.id) === String(order.event_id))
      if (found) eventMap.set(String(order.event_id), found)
    }
  }

  return Array.from(eventMap.values())
}

// â”€â”€─ Mobile Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€─
const OrderCard = ({ order, onView, onDelete, onStatusChange, events = [] }) => {
  const orderEvents = getOrderEvents(order, events)
  const isSpecial = orderEvents.some(e => e.is_special || e.type === 'special') || order.events?.type === 'special' || !!order.events?.theme_color
  const themeColor = isSpecial ? (orderEvents.find(e => e.theme_color)?.theme_color || order.events?.theme_color) : null

  const borderStyle = themeColor
    ? { borderLeftColor: themeColor, borderLeftWidth: '3px' }
    : {}

  const contactLine = order.whatsapp && order.whatsapp !== '-'
    ? `WA: ${order.whatsapp}`
    : order.instagram && order.instagram !== '-'
    ? `IG: ${order.instagram}`
    : null

  const isOtsQr = order.payment_proof_url === 'QR' || order.payment_proof_url === 'QR Code'
  const paymentBadge = order.is_ots
    ? (isOtsQr
        ? { label: 'OTS', cls: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20' }
        : { label: 'OTS', cls: 'bg-[#24C6F5]/10 text-nz-cyan border-[#24C6F5]/20' })
    : null

  return (
    <div
      className="bg-nz-surface border border-nz-border rounded-2xl overflow-hidden shadow-lg"
      style={borderStyle}
    >
      {/* ── TOP: nama + kontak + status bayar/OTS ── */}
      <div className="px-4 pt-3.5 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-black text-nz-text leading-snug break-words">
                {order.nama_lengkap}
              </span>
              {isSpecial && (
                <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border shrink-0"
                  style={{ color: themeColor, borderColor: themeColor, background: `${themeColor}15` }}>
                  Special
                </span>
              )}
            </div>
            {contactLine && (
              <div className="mt-0.5">
                <span className="text-[11px] text-nz-cyan break-all">{contactLine}</span>
              </div>
            )}
          </div>

          <div className="shrink-0">
            {paymentBadge ? (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${paymentBadge.cls}`}>
                {paymentBadge.label}
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg border bg-nz-cyan/10 text-nz-cyan border-nz-cyan/20">
                PO
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── MIDDLE: items + notes ── */}
      <div className="px-4 py-2 border-t border-nz-border/60">
        <div className="space-y-0.5">
          {order.order_items?.length > 0
            ? order.order_items.map((item, idx) => {
                const itemEvId = item.event_id || order.event_id
                const itemEv = itemEvId ? (events.find(e => String(e.id) === String(itemEvId)) || (order.events && String(order.events.id) === String(itemEvId) ? order.events : null)) : null
                const itemEventName = itemEv?.nama || itemEv?.name

                return (
                  <div key={idx} className="text-xs text-nz-text/80 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="font-medium truncate">{item.item_name}</span>
                      <span className="text-nz-muted font-bold shrink-0">×{item.quantity}</span>
                    </div>
                    {orderEvents.length > 1 && itemEventName && (
                      <span className="text-[10px] text-nz-muted bg-nz-hover/60 border border-nz-border/60 px-1.5 py-0.5 rounded shrink-0 max-w-[120px] truncate" title={itemEventName}>
                        {itemEventName}
                      </span>
                    )}
                  </div>
                )
              })
            : <span className="text-nz-muted text-xs">Tidak ada item</span>
          }
        </div>
        {order.catatan && (
          <div className="mt-2 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
            <span className="text-[11px] text-amber-700 dark:text-amber-300 leading-snug">{order.catatan}</span>
          </div>
        )}
      </div>

      {/* ── BOTTOM: total + tanggal & event + status select (besar) + edit/detail ── */}
      <div className="px-4 py-3 border-t border-nz-border bg-nz-surface space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-base font-black text-nz-primary">
              Rp {order.total_harga?.toLocaleString('id-ID')}
            </div>
            <div className="flex items-center flex-wrap gap-x-1.5 gap-y-0.5 text-[10px] text-nz-muted mt-0.5">
              <span>
                {new Date(order.created_at).toLocaleDateString('id-ID', {
                  day: '2-digit', month: 'short', year: 'numeric'
                })}
              </span>
              {orderEvents.length > 0 && (
                <>
                  <span>·</span>
                  <span className="font-semibold text-nz-text/80 truncate max-w-[160px]">
                    {orderEvents[0].nama || orderEvents[0].name}
                  </span>
                  {orderEvents.length > 1 && (
                    <span
                      className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-nz-primary/20 text-nz-cyan border border-[#9D26FF]/30"
                      title={orderEvents.map(e => e.nama || e.name).join(', ')}
                    >
                      +{orderEvents.length - 1}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!order.is_ots && order.payment_proof_url && (
              <a
                href={order.payment_proof_url}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3 inline-flex items-center gap-1.5 text-xs text-nz-cyan bg-nz-cyan/10 border border-nz-cyan/25 rounded-xl font-bold transition hover:bg-nz-cyan/20"
                title="Lihat Bukti Pembayaran"
              >
                <FaImage className="text-xs" /> Bukti
              </a>
            )}
            <button
              onClick={() => onView(order)}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-nz-hover/60 hover:bg-nz-hover text-nz-muted hover:text-nz-text transition-colors border border-nz-border shrink-0"
              title={order.is_ots ? 'Edit / Hapus Order OTS' : 'Detail / Hapus Order'}
            >
              {order.is_ots ? <FaEdit className="text-sm" /> : <FaEye className="text-sm" />}
            </button>
          </div>
        </div>

        {/* Full-width larger status selector */}
        <CustomSelect
          value={order.status}
          onChange={(e) => onStatusChange(order.id, e.target.value)}
          variant="status"
          className="py-2.5 px-4 text-sm"
          options={[
            { value: 'pending',   label: 'Unchecked' },
            { value: 'checked',   label: 'Checked' },
            { value: 'completed', label: 'Completed' },
          ]}
        />
      </div>
    </div>
  )
}

// â”€â”€─ Main RenderTable â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const RenderTable = ({ data, title, icon, emptyMessage, action, loading, onView, onDelete, onStatusChange, events = [] }) => {
  return (
    <div className="bg-nz-surface backdrop-blur-xl border border-nz-border rounded-2xl shadow-2xl overflow-hidden mb-6 relative">
      {/* Sleek top loading progress bar for background refreshes */}
      {loading && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#9D26FF] to-transparent animate-pulse z-20" />
      )}

      {/* Header */}
      <div className="p-4 md:p-5 border-b border-nz-border flex flex-wrap items-center justify-between gap-3 bg-nz-surface">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-base md:text-lg font-bold text-nz-text truncate">
            {title}
          </h3>
          <span className="text-[11px] md:text-xs font-semibold px-2 py-0.5 rounded-full bg-nz-hover text-nz-muted border border-nz-border shrink-0">
            {loading ? '...' : `${data.length} items`}
          </span>
        </div>
        {action && (
          <div className="shrink-0">
            {action}
          </div>
        )}
      </div>

      {/* â”€â”€ MOBILE: Card List (< md) â”€â”€ */}
      <div className="md:hidden">
        {loading ? (
          <div className="p-3 space-y-3">
            {[1, 2, 3].map((k) => (
              <CardSkeleton key={k} />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="py-14 text-center text-nz-muted text-sm px-4">
            {emptyMessage}
          </div>
        ) : (
          <div className="p-3 space-y-3">
            {data.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                events={events}
                onView={onView}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {/* â”€â”€ DESKTOP: Table (≥ md) â”€â”€ */}
      <div className="hidden md:block overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[1000px] text-left border-collapse">
          <thead className="bg-nz-hover text-nz-text/80 uppercase text-[11px] font-bold tracking-wider border-b border-nz-border">
            <tr>
              <th className="px-4 py-3.5">Nama</th>
              <th className="px-4 py-3.5">Event</th>
              <th className="px-4 py-3.5">Items</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Bukti Pembayaran</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Total</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Tanggal</th>
              <th className="px-4 py-3.5 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-nz-border/60 text-sm text-nz-text">
            {loading ? (
              [1, 2, 3, 4].map((k) => (
                <TableSkeletonRow key={k} />
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-12 text-nz-muted text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((order) => {
                const orderEvents = getOrderEvents(order, events)
                const isSpecial = orderEvents.some(e => e.is_special || e.type === 'special') || order.events?.type === 'special' || !!order.events?.theme_color
                const themeColor = isSpecial ? (orderEvents.find(e => e.theme_color)?.theme_color || order.events?.theme_color) : order.is_merch ? '#9D26FF' : null

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-nz-hover/60 transition-colors duration-150"
                    style={themeColor ? { borderLeft: `4px solid ${themeColor}` } : {}}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-nz-text">{order.nama_lengkap}</span>
                        {isSpecial && (
                          <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border" style={{ color: themeColor, borderColor: `${themeColor}50`, backgroundColor: `${themeColor}15` }}>
                            Special
                          </span>
                        )}
                        {order.is_merch && (
                          <span className="text-[9px] font-black uppercase tracking-wider text-nz-primary px-1.5 py-0.5 rounded bg-nz-primary/15 border border-[#9D26FF]/30">
                            Merch
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-nz-cyan font-medium mt-0.5">
                        {order.whatsapp && order.whatsapp !== '-' ? `WA: ${order.whatsapp}` : order.instagram && order.instagram !== '-' ? `IG: ${order.instagram}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {orderEvents.length > 0 ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-semibold text-nz-text">
                            {orderEvents[0].nama || orderEvents[0].name}
                          </span>
                          {orderEvents.length > 1 && (
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-nz-primary/20 text-nz-cyan border border-[#9D26FF]/30 cursor-help"
                              title={orderEvents.map(e => e.nama || e.name).join(', ')}
                            >
                              +{orderEvents.length - 1} event
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-nz-muted text-xs">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="space-y-1">
                        {order.order_items?.map((item, idx) => (
                          <div key={idx} className="text-xs text-nz-text/80">
                            <span className="font-medium">{item.item_name}</span>
                            <span className="text-nz-muted font-bold ml-1">x{item.quantity}</span>
                          </div>
                        )) || <span className="text-nz-muted text-xs">No items</span>}
                        {order.catatan && (
                          <div className="mt-1 text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-md px-2 py-0.5 max-w-[250px] truncate" title={order.catatan}>
                            {order.catatan}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col gap-1 items-start">
                        {!order.is_ots && order.payment_proof_url ? (
                          <a
                            href={order.payment_proof_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-nz-cyan hover:underline bg-nz-cyan/10 px-2.5 py-1 rounded-lg border border-nz-cyan/20 font-medium transition-colors whitespace-nowrap"
                          >
                            <FaImage /> Lihat Bukti
                          </a>
                        ) : order.is_ots ? (
                          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                            (order.payment_proof_url === 'QR' || order.payment_proof_url === 'QR Code')
                              ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20'
                              : 'bg-[#24C6F5]/10 text-nz-cyan border-[#24C6F5]/20'
                          }`}>
                            {(order.payment_proof_url === 'QR' || order.payment_proof_url === 'QR Code') ? 'OTS · QRIS' : 'OTS · Cash'}
                          </span>
                        ) : (
                          <span className="text-nz-muted text-xs">-</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-nz-primary text-sm whitespace-nowrap">
                      Rp {order.total_harga?.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3.5">
                      <CustomSelect
                        value={order.status}
                        onChange={(e) => onStatusChange(order.id, e.target.value)}
                        variant="status"
                        options={[
                          { value: 'pending',   label: 'Unchecked' },
                          { value: 'checked',   label: 'Checked' },
                          { value: 'completed', label: 'Completed' },
                        ]}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-nz-muted font-medium whitespace-nowrap">
                      {new Date(order.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onView(order)}
                          className="text-nz-muted hover:text-nz-text p-2 rounded-lg hover:bg-nz-hover transition-colors"
                          title={order.is_ots ? 'Edit Order OTS' : 'Detail Order'}
                        >
                          {order.is_ots ? <FaEdit className="text-base" /> : <FaEye className="text-base" />}
                        </button>
                        <button
                          onClick={() => onDelete(order.id)}
                          className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-500/10 transition-colors"
                          title="Hapus Order"
                        >
                          <FaTrash className="text-base" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RenderTable
