import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FaTimes, FaShoppingCart, FaPlus, FaMinus, FaTrash, 
  FaChevronRight, FaShoppingBag, FaTicketAlt, FaInfoCircle 
} from 'react-icons/fa'

const CartDrawer = ({
  isOpen,
  onClose,
  cart = [],
  merchCart = [],
  updateQuantity,
  removeFromCart,
  updateMerchQuantity,
  removeFromMerchCart,
  totalHarga = 0,
  totalMerchHarga = 0,
  onCheckoutCheki,
  onCheckoutMerch
}) => {
  const hasCheki = cart && cart.length > 0
  const hasMerch = merchCart && merchCart.length > 0
  const totalItems = (cart?.length || 0) + (merchCart?.length || 0)

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Click-outside backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 transition-opacity cursor-pointer"
          />

          {/* Floating Pop Up Card anchored above bottom center bar */}
          <div className="fixed bottom-24 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="pointer-events-auto w-full sm:w-[440px] max-h-[min(540px,calc(100vh-8rem))] bg-[var(--pub-bg)] border border-[var(--pub-border)] rounded-none shadow-2xl text-[var(--pub-fg)] flex flex-col overflow-hidden origin-bottom"
            >
              {/* Pop Up Header */}
              <div className="px-4 py-3 border-b border-[var(--pub-border)] flex items-center justify-between bg-[var(--pub-surface)] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-none bg-[#9333EA] text-white flex items-center justify-center text-xs">
                  <FaShoppingCart />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-mono font-bold text-[var(--pub-fg)] uppercase tracking-[0.16em]">
                      Keranjang Belanja
                    </h3>
                    <span className="px-1.5 py-0.5 rounded-none text-[10px] font-mono font-bold bg-[#9333EA] text-white">
                      {totalItems}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Keranjang"
                className="w-7 h-7 rounded-none bg-transparent hover:bg-[var(--pub-border)] text-[var(--pub-muted)] hover:text-[var(--pub-fg)] flex items-center justify-center border border-[var(--pub-border)] transition-colors cursor-pointer"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>

            {/* Pop Up Body - Items List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
              {totalItems === 0 ? (
                <div className="py-10 flex flex-col items-center justify-center text-center text-[var(--pub-muted)] space-y-2">
                  <div className="w-12 h-12 rounded-none bg-[var(--pub-surface)] border border-[var(--pub-border)] flex items-center justify-center text-[var(--pub-muted)] text-lg">
                    <FaShoppingCart />
                  </div>
                  <p className="text-xs font-mono font-bold text-[var(--pub-fg)] uppercase tracking-wider">Keranjang masih kosong</p>
                  <p className="text-[11px] text-[var(--pub-muted)]">Pilih tiket cheki atau merchandise favoritmu.</p>
                </div>
              ) : (
                <>
                  {/* Notice if both types exist */}
                  {hasCheki && hasMerch && (
                    <div className="p-2.5 rounded-none bg-[#9333EA]/10 border border-[#9333EA]/30 flex items-start gap-2">
                      <FaInfoCircle className="text-[#9333EA] text-xs shrink-0 mt-0.5" />
                      <p className="text-[10px] text-[var(--pub-muted)] leading-tight">
                        Tiket Cheki & Merchandise memiliki rekening terpisah. Silakan checkout satu per satu.
                      </p>
                    </div>
                  )}

                  {/* Section: Cheki Items */}
                  {hasCheki && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between pb-1 border-b border-[var(--pub-border)] text-[10px] font-mono font-bold">
                        <span className="text-[#9333EA] uppercase tracking-wider flex items-center gap-1">
                          <FaTicketAlt className="text-[9px]" /> Tiket Cheki
                        </span>
                        <span className="text-[var(--pub-muted)]">
                          IDR {totalHarga.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {cart.map((item) => {
                          const itemId = item.cartId || item.id
                          return (
                            <div
                              key={itemId}
                              className="p-2.5 rounded-none bg-[var(--pub-surface)] border border-[var(--pub-border)] flex items-center gap-2.5 hover:border-[var(--pub-muted)] transition-colors group"
                            >
                              <div className="w-11 h-11 rounded-none overflow-hidden bg-[var(--pub-bg)] border border-[var(--pub-border)] shrink-0">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-1">
                                  <div className="min-w-0">
                                    <h4 className="text-xs font-bold text-[var(--pub-fg)] truncate leading-tight">
                                      {item.baseName || item.name}
                                    </h4>
                                    {item.event_name && (
                                      <p className="text-[10px] text-[var(--pub-muted)] truncate leading-tight mt-0.5">
                                        {item.event_name}
                                      </p>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeFromCart(itemId)}
                                    aria-label="Hapus item"
                                    className="text-[var(--pub-muted)] hover:text-red-400 transition-colors p-1 shrink-0"
                                  >
                                    <FaTrash className="text-[9px]" />
                                  </button>
                                </div>

                                <div className="flex items-center justify-between mt-1.5">
                                  <span className="text-xs font-bold text-[#9333EA] font-mono">
                                    IDR {Number(item.price).toLocaleString('id-ID')}
                                  </span>

                                  <div className="flex items-center bg-[var(--pub-bg)] border border-[var(--pub-border)] rounded-none p-0.5">
                                    <button
                                      type="button"
                                      onClick={() => updateQuantity(itemId, -1)}
                                      className="w-4 h-4 flex items-center justify-center hover:bg-[var(--pub-border)] rounded-none text-[var(--pub-muted)] hover:text-[var(--pub-fg)] transition-colors cursor-pointer"
                                    >
                                      <FaMinus className="text-[7px]" />
                                    </button>
                                    <span className="w-5 text-center text-[11px] font-bold font-mono text-[var(--pub-fg)]">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateQuantity(itemId, 1)}
                                      className="w-4 h-4 flex items-center justify-center hover:bg-[var(--pub-border)] rounded-none text-[#9333EA] transition-colors cursor-pointer"
                                    >
                                      <FaPlus className="text-[7px]" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Section: Merch Items */}
                  {hasMerch && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between pb-1 border-b border-[var(--pub-border)] text-[10px] font-mono font-bold">
                        <span className="text-[var(--pub-fg)] uppercase tracking-wider flex items-center gap-1">
                          <FaShoppingBag className="text-[9px]" /> Merchandise
                        </span>
                        <span className="text-[var(--pub-muted)]">
                          IDR {totalMerchHarga.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {merchCart.map((item) => (
                          <div
                            key={item.cartId}
                            className="p-2.5 rounded-none bg-[var(--pub-surface)] border border-[var(--pub-border)] flex items-center gap-2.5 hover:border-[var(--pub-muted)] transition-colors group"
                          >
                            <div className="w-11 h-11 rounded-none overflow-hidden bg-[var(--pub-bg)] border border-[var(--pub-border)] shrink-0">
                              {item.gambar_url ? (
                                <img
                                  src={item.gambar_url}
                                  alt={item.nama}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[var(--pub-muted)]">
                                  <FaShoppingBag className="text-sm" />
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-1">
                                <div className="min-w-0">
                                  <h4 className="text-xs font-bold text-[var(--pub-fg)] truncate leading-tight">
                                    {item.nama}
                                  </h4>
                                  {item.size && (
                                    <span className="inline-block text-[9px] bg-[var(--pub-surface)] border border-[var(--pub-border)] px-1.5 py-0.5 rounded-none text-[var(--pub-muted)] font-mono font-bold uppercase mt-0.5">
                                      Size: {item.size}
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeFromMerchCart(item.cartId)}
                                  aria-label="Hapus item merch"
                                  className="text-[var(--pub-muted)] hover:text-red-400 transition-colors p-1 shrink-0"
                                >
                                  <FaTrash className="text-[9px]" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between mt-1.5">
                                <span className="text-xs font-bold text-[var(--pub-fg)] font-mono">
                                  IDR {Number(item.harga).toLocaleString('id-ID')}
                                </span>

                                <div className="flex items-center bg-[var(--pub-bg)] border border-[var(--pub-border)] rounded-none p-0.5">
                                  <button
                                    type="button"
                                    onClick={() => updateMerchQuantity(item.cartId, -1)}
                                    className="w-4 h-4 flex items-center justify-center hover:bg-[var(--pub-border)] rounded-none text-[var(--pub-muted)] hover:text-[var(--pub-fg)] transition-colors cursor-pointer"
                                  >
                                    <FaMinus className="text-[7px]" />
                                  </button>
                                  <span className="w-5 text-center text-[11px] font-bold font-mono text-[var(--pub-fg)]">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateMerchQuantity(item.cartId, 1)}
                                    className="w-4 h-4 flex items-center justify-center hover:bg-[var(--pub-border)] rounded-none text-[var(--pub-fg)] transition-colors cursor-pointer"
                                  >
                                    <FaPlus className="text-[7px]" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Pop Up Footer - Subtotals & Action Buttons */}
            {totalItems > 0 && (
              <div className="p-3 border-t border-[var(--pub-border)] bg-[var(--pub-surface)] space-y-2 shrink-0">
                <div className="flex items-center justify-between text-xs font-mono px-1">
                  <span className="text-[var(--pub-muted)] uppercase tracking-wider">Total Keseluruhan</span>
                  <span className="text-sm font-bold text-[var(--pub-fg)]">
                    IDR {(totalHarga + totalMerchHarga).toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="space-y-1.5 pt-0.5">
                  {hasCheki && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        if (onCheckoutCheki) onCheckoutCheki()
                      }}
                      className="w-full py-2.5 px-3 rounded-none font-mono font-bold uppercase tracking-wider text-[11px] bg-[#9333EA] hover:bg-[#7E22CE] text-white flex items-center justify-between transition-colors active:scale-[0.99] cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <FaTicketAlt className="text-xs" />
                        <span>Checkout Tiket Cheki</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono">
                        <span>IDR {totalHarga.toLocaleString('id-ID')}</span>
                        <FaChevronRight className="text-[9px]" />
                      </div>
                    </button>
                  )}

                  {hasMerch && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        if (onCheckoutMerch) onCheckoutMerch()
                      }}
                      className="w-full py-2.5 px-3 rounded-none font-mono font-bold uppercase tracking-wider text-[11px] bg-[var(--pub-invert-bg)] hover:opacity-90 text-[var(--pub-invert-fg)] flex items-center justify-between transition-colors active:scale-[0.99] cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <FaShoppingBag className="text-xs" />
                        <span>Checkout Merchandise</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono">
                        <span>IDR {totalMerchHarga.toLocaleString('id-ID')}</span>
                        <FaChevronRight className="text-[9px]" />
                      </div>
                    </button>
                  )}
                </div>
              </div>
            )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}

export default CartDrawer
