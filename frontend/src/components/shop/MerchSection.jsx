import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FaPlus, FaBox } from 'react-icons/fa'
import { useFlyToCart } from '../../context/FlyToCartContext'
import SectionBackdrop from '../ui/SectionBackdrop'

const MerchSection = ({
  loading = false,
  merch = [],
  merchCart = [],
  setSelectedMerch,
  addToMerchCart
}) => {
  const { triggerFly } = useFlyToCart()
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Extract unique categories (only present if > 1)
  const categories = useMemo(() => {
    const set = new Set()
    merch.forEach(item => {
      if (item.category && typeof item.category === 'string' && item.category.trim()) {
        set.add(item.category.trim())
      }
    })
    return Array.from(set)
  }, [merch])

  const filteredMerch = useMemo(() => {
    if (selectedCategory === 'all') return merch
    return merch.filter(item => (item.category || '').toLowerCase() === selectedCategory.toLowerCase())
  }, [merch, selectedCategory])

  if (loading && merch.length === 0) {
    return (
      <div className="w-screen relative left-1/2 -translate-x-1/2 bg-[#F4F4F5] border-y border-black/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-l border-black/15">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="border-r border-b border-black/15 bg-white p-4 sm:p-5">
                <div aria-hidden="true" className="pub-skel-contrast w-full aspect-[4/5] mb-3" />
                <div aria-hidden="true" className="pub-skel-contrast w-4/5 h-4 mb-2" />
                <div aria-hidden="true" className="pub-skel-contrast w-1/2 h-3 mb-3" />
                <div className="border-t border-black/10 pt-2 mb-3 flex items-center justify-between gap-2">
                  <div aria-hidden="true" className="pub-skel-contrast w-10 h-2.5" />
                  <div aria-hidden="true" className="pub-skel-contrast w-16 h-3" />
                </div>
                <div aria-hidden="true" className="pub-skel-contrast w-full h-10" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!loading && merch.length === 0) {
    return (
      <div className="w-screen relative left-1/2 -translate-x-1/2 bg-[#F4F4F5] border-y border-black/15">
        <div className="py-24 text-center text-sm text-black/50 font-medium font-mono uppercase tracking-wider">
          Belum ada produk.
        </div>
      </div>
    )
  }

  return (
    <div className="w-screen relative left-1/2 -translate-x-1/2 overflow-x-clip bg-[#F4F4F5] text-[#09090B] border-y border-black/15">
      <SectionBackdrop variant="blueprint-arcs" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Filter kategori chip, hanya muncul jika ada > 1 kategori */}
      {categories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-none text-[11px] font-mono font-bold uppercase tracking-wider transition-colors border shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#9333EA] text-white border-[#9333EA]'
                : 'bg-transparent text-black/50 border-black/20 hover:text-black hover:border-black/40'
            }`}
          >
            Semua
          </button>
          {categories.map(cat => {
            const isAct = selectedCategory.toLowerCase() === cat.toLowerCase()
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-none text-[11px] font-mono font-bold uppercase tracking-wider transition-colors border shrink-0 ${
                  isAct
                    ? 'bg-[#9333EA] text-white border-[#9333EA]'
                    : 'bg-transparent text-black/50 border-black/20 hover:text-black hover:border-black/40'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      )}

      {/* Grid produk */}
      {filteredMerch.length === 0 ? (
        <div className="py-20 text-center text-sm text-black/50 font-medium font-mono uppercase tracking-wider">
          Belum ada produk.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-l border-black/15">
          {filteredMerch.map((item, idx) => {
            const inCart = merchCart.find(i => i.id === item.id)
            const isClosed = item.available === false
            const isOutOfStock = !isClosed && item.stok !== null && item.stok !== undefined && item.stok <= (inCart?.quantity || 0)
            const isSoldOut = isClosed || isOutOfStock
            const hasSizes = item.sizes && Array.isArray(item.sizes) && item.sizes.length > 0

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => !isSoldOut && setSelectedMerch(item)}
                className={`group border-r border-b border-black/15 bg-white p-4 sm:p-5 flex flex-col justify-between transition-colors hover:bg-[#FAFAFA] cursor-pointer ${
                  isSoldOut ? 'opacity-60 cursor-not-allowed' : ''
                }`}
              >
                <div>
                  {/* Tiny index + status pill */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10px] font-bold text-black/40 tracking-wider">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {isSoldOut ? (
                      <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/35">
                        Sold Out
                      </span>
                    ) : item.category ? (
                      <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/45 truncate">
                        {item.category}
                      </span>
                    ) : null}
                  </div>

                  {/* Foto rasio 4:5 */}
                  <div className="relative w-full aspect-[4/5] rounded-none overflow-hidden bg-[#E4E4E7] mb-3">
                    {item.gambar_url ? (
                      <img
                        src={item.gambar_url}
                        alt={item.nama}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-black/40">
                        <FaBox className="text-2xl" />
                      </div>
                    )}
                  </div>

                  {/* Nama produk */}
                  <h4 className="text-xs sm:text-sm font-bold text-[#09090B] uppercase tracking-tight leading-snug line-clamp-2 group-hover:text-[#9333EA] transition-colors">
                    {item.nama}
                  </h4>

                  {/* Hairline price row */}
                  <div className="mt-2 mb-3 border-t border-black/10 pt-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-black/40">
                      Price
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#09090B] font-mono">
                      IDR {Number(item.harga).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Full-width sharp action bar */}
                <div>
                  {isSoldOut ? (
                    <button
                      type="button"
                      disabled
                      className="w-full h-10 rounded-none bg-black/5 border border-black/10 text-black/40 flex items-center justify-center font-mono font-bold text-[10px] uppercase tracking-[0.16em] cursor-not-allowed select-none"
                    >
                      Sold Out
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Tambah ${item.nama}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        const rect = e.currentTarget.getBoundingClientRect()
                        const startPos = {
                          x: rect.left + rect.width / 2,
                          y: rect.top + rect.height / 2
                        }
                        if (triggerFly && item.gambar_url) {
                          triggerFly(startPos, item.gambar_url)
                        }
                        if (hasSizes) {
                          setSelectedMerch(item)
                        } else {
                          addToMerchCart(item)
                        }
                      }}
                      className="w-full h-10 rounded-none bg-[#09090B] hover:bg-[#9333EA] text-white flex items-center justify-center gap-1.5 font-mono font-bold text-[11px] uppercase tracking-[0.14em] transition-colors active:scale-[0.98] cursor-pointer"
                    >
                      <FaPlus className="text-[10px]" />
                      <span>Tambah</span>
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
      </div>
    </div>
  )
}

export default MerchSection
