import { motion, AnimatePresence } from 'framer-motion'
import { FaPlus, FaMinus } from 'react-icons/fa'
import SectionBackdrop from '../ui/SectionBackdrop'

const DEFAULT_FAQS = [
  {
    id: 'faq-1',
    tanya: 'Apa itu sesi Cheki di NOIZE?',
    jawab: 'Cheki adalah sesi foto polaroid instan (2-Shot bersama member idola pilihan Anda atau 1 frame seluruh member). Setiap foto ditandatangani langsung oleh member dengan pesan personal eksklusif saat event.'
  },
  {
    id: 'faq-2',
    tanya: 'Bagaimana cara memesan tiket Cheki dan Merchandise?',
    jawab: 'Buka menu Shop resmi, pilih kategori Cheki atau Apparel yang Anda inginkan, masukkan ke keranjang, lalu selesaikan pembayaran melalui transfer bank terverifikasi.'
  },
  {
    id: 'faq-3',
    tanya: 'Setelah checkout berhasil, apa yang harus dilakukan saat hari acara?',
    jawab: 'Anda akan menerima bukti konfirmasi digital / nomor pesanan. Tunjukkan bukti tersebut ke booth resmi NOIZE di venue untuk ditukar dengan tiket antrean fisik.'
  },
  {
    id: 'faq-4',
    tanya: 'Apakah menerima pembelian tiket Cheki langsung di lokasi (OTS)?',
    jawab: 'Ya, tiket Cheki dan merchandise tersedia untuk pembelian On The Spot (OTS) di venue selama slot kuota sesi per member masih tersedia.'
  },
  {
    id: 'faq-5',
    tanya: 'Bagaimana jika berhalangan hadir setelah memesan?',
    jawab: 'Pesanan tiket yang telah dibayar tidak dapat dibatalkan, namun Anda dapat menghubungi admin kami melalui Instagram @noize.official sebelum event untuk konfirmasi delegasi.'
  }
]

const FAQSection = ({ faqSettings, faqs = [], openFaq, setOpenFaq }) => {
  const activeFaqs = (faqs && faqs.length > 0)
    ? faqs.filter(f => f.is_active !== false)
    : DEFAULT_FAQS.filter(f => f.is_active !== false)

  if (!activeFaqs || activeFaqs.length === 0) {
    return null
  }

  const badge = faqSettings?.badge || 'FREQUENTLY ASKED'
  const title = faqSettings?.title || 'HELP CENTER'
  const subtitle = faqSettings?.subtitle || 'Pertanyaan umum seputar jadwal, pemesanan tiket Cheki, dan merchandise NOIZE.'

  return (
    <section id="faq" className="py-20 md:py-28 bg-[#F4F4F5] text-[#09090B] relative z-40 overflow-x-clip border-t border-black/15">
      <SectionBackdrop variant="blueprint-arcs" />
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">

          {/* Sticky editorial header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-black/50 uppercase block mb-2">
              {badge}
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] uppercase leading-[0.95] text-[#09090B]">
              {title}<span className="text-[#9333EA]">.</span>
            </h2>
            <p className="text-sm text-black/60 mt-4 max-w-sm leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Hairline accordions */}
          <div className="lg:col-span-8 border-t border-black/15">
            {activeFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={faq.id || idx} className="border-b border-black/15">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 sm:py-6 px-1 sm:px-2 text-left flex items-center justify-between gap-4 group"
                    aria-expanded={isOpen}
                  >
                    <span className="flex items-baseline gap-3 sm:gap-5 min-w-0">
                      <span className={`font-mono text-[11px] font-bold shrink-0 ${isOpen ? 'text-[#9333EA]' : 'text-black/40'}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className={`font-display text-base sm:text-lg font-bold tracking-[-0.01em] transition-colors ${isOpen ? 'text-[#09090B]' : 'text-black/75 group-hover:text-[#09090B]'}`}>
                        {faq.tanya}
                      </span>
                    </span>
                    <span className={`flex-shrink-0 w-8 h-8 rounded-none border flex items-center justify-center transition-colors ${isOpen ? 'bg-[#9333EA] border-[#9333EA] text-white' : 'border-black/20 text-black/50 group-hover:text-[#09090B] group-hover:border-black/50'}`}>
                      {isOpen ? <FaMinus size={9} /> : <FaPlus size={9} />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pl-1 sm:pl-10 pr-10 text-sm text-black/60 leading-relaxed">
                          {faq.jawab}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>

        </div>
      </div>
    </section>
  )
}

export default FAQSection
