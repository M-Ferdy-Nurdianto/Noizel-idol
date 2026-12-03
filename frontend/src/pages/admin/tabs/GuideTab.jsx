import React, { useState, useEffect, useRef } from 'react'
import {
  FaBookOpen,
  FaCheckCircle,
  FaTimesCircle,
  FaSearch,
  FaShoppingCart,
  FaCalendar,
  FaUsers,
  FaBox,
  FaHome,
  FaInfoCircle,
  FaChartBar,
  FaEdit,
  FaArrowRight,
  FaArrowLeft,
  FaLightbulb,
  FaExclamationTriangle
} from 'react-icons/fa'

const MUST_DO = [
  'Cek Bukti Pembayaran dulu sebelum mengubah status PO jadi Checked agar hitungan di Recap dan Export sesuai.',
  'Pilih event yang sesuai di filter Orders sebelum mencatat Order OTS supaya masuk ke event yang benar.',
  'Cek Live Preview (Desktop & Mobile) setelah mengatur foto Hero atau konten halaman depan sebelum menekan Simpan.'
]

const DO_NOT = [
  'Jangan hapus Event atau Member yang masih punya transaksi. Tandai selesai atau nonaktifkan agar data Recap tidak hilang.',
  'Jangan unggah foto terlalu kecil atau rasio salah (3:4 profil, 4:5 Shop) agar gambar di website tidak pecah atau terpotong.',
  'Jangan lupa mematikan Maintenance setelah selesai mengedit, karena pengunjung tidak bisa membuka website selama mode ini aktif.'
]

const GUIDE_SECTIONS = [
  {
    id: 'orders',
    tabId: 'orders',
    title: '1. Orders',
    icon: FaShoppingCart,
    summary: 'Mengelola daftar pesanan Cheki dan Merch serta mencatat Order OTS.',
    listHeading: 'Langkah',
    isOrdered: true,
    items: [
      'Pilih filter tab di atas: All, OTS, PO, Special, atau Merch untuk melihat jenis pesanan tertentu.',
      'Pada pesanan PO, klik "Lihat Bukti" untuk membuka foto bukti transfer atau QRIS yang diunggah pembeli.',
      'Ubah status pesanan di dropdown: Unchecked (baru masuk) → Checked (lunas) → Completed (selesai).',
      'Untuk mencatat Order OTS, pilih event di filter dulu lalu klik "+ Order OTS". Isi nama pembeli, pilih Cash atau QRIS, pilih member, lalu klik Simpan.',
      'Klik "Export Data" untuk mengunduh laporan pesanan dalam format PDF atau Excel.'
    ],
    tips: 'Status Checked dan Completed otomatis terhitung rapi di halaman Recap dan file Export PDF/Excel.',
    caution: 'Menghapus pesanan bersifat permanen dan langsung mengurangi total di Recap. Gunakan hanya untuk data ganda atau uji coba.'
  },
  {
    id: 'events',
    tabId: 'events',
    title: '2. Events',
    icon: FaCalendar,
    summary: 'Mengatur jadwal acara yang tampil di beranda dan halaman Shop.',
    listHeading: 'Langkah',
    isOrdered: true,
    items: [
      'Klik "+ Tambah Event", lalu isi nama event, tanggal, lokasi, jam event, dan jam cheki.',
      'Di bagian Lineup, centang member yang ikut. Member yang tidak dicentang otomatis tampil "Not Attending" di Shop dan tidak muncul di form OTS.',
      'Untuk acara khusus, aktifkan "Special Event", isi nama tema, warna, serta atur apakah OTS dan harga khusus diaktifkan.',
      'Jika acara sudah lewat, ubah statusnya menjadi selesai agar tidak lagi muncul sebagai pilihan aktif di Shop.'
    ],
    tips: 'Jadwal yang aktif di sini otomatis tampil di bagian Schedule halaman depan dan dropdown pilih event di halaman Shop.',
    caution: 'Jangan menghapus event yang sudah memiliki pesanan. Tandai selesai saja agar riwayat transaksi dan Recap tetap aman.'
  },
  {
    id: 'members',
    tabId: 'members',
    title: '3. Members',
    icon: FaUsers,
    summary: 'Mengatur data grup NOIZE dan profil tiap member di website.',
    listHeading: 'Bagian yang Bisa Diatur',
    isOrdered: false,
    items: [
      'Kartu NOIZE (grup): mengatur foto grup, foto Shop, tagline, Instagram resmi, dan saklar aktif/nonaktif Group Cheki.',
      'Profil Member: tambah atau edit nama panggung, tanggal lahir, hobi, jikoshoukai, Instagram, dan angka urutan tampil.',
      'Foto Member: unggah Foto Profil (rasio 3:4) untuk halaman About Us dan Foto Shop (rasio 4:5) untuk kartu Cheki.'
    ],
    tips: 'Angka urutan menentukan posisi member dari kiri ke kanan di halaman About Us dan Shop. Matikan saklar Group Cheki jika sesi grup sedang tidak dibuka.',
    caution: 'Menonaktifkan status hadir member lebih aman daripada menghapus member, karena data pesanan lama tetap utuh.'
  },
  {
    id: 'merch',
    tabId: 'merch',
    title: '4. Merchandise',
    icon: FaBox,
    summary: 'Mengatur batch PO, katalog produk, stok, dan foto merch di Shop.',
    listHeading: 'Langkah',
    isOrdered: true,
    items: [
      'Buat atau aktifkan Batch Merch terlebih dahulu untuk mengelompokkan produk berdasarkan periode rilis.',
      'Klik "+ Tambah Merch", lalu isi nama produk, harga, stok, kategori, deskripsi, dan pilihan varian atau ukuran.',
      'Unggah foto utama produk dan foto size chart (jika ada).',
      'Gunakan tombol "Duplikat" untuk membuat produk baru dengan format yang mirip.'
    ],
    tips: 'Jika stok diisi 0 atau Batch Merch ditutup, produk otomatis berubah menjadi SOLD OUT di halaman Shop.',
    caution: 'Jangan menghapus Batch Merch yang masih memiliki pesanan aktif karena data pesanan terkait bisa ikut terdampak.'
  },
  {
    id: 'home',
    tabId: 'home',
    title: '5. Home',
    icon: FaHome,
    summary: 'Mengatur foto Hero, teks perkenalan, dan daftar FAQ di beranda.',
    listHeading: 'Bagian yang Bisa Diatur',
    isOrdered: false,
    items: [
      'Hero: ganti foto desktop dan mobile tiap member, lalu atur posisi atau zoom lewat Live Preview sebelum klik Simpan.',
      'Who Is Noize: ubah teks perkenalan grup yang tampil di halaman utama.',
      'FAQ: tambah, ubah, atau hapus daftar tanya-jawab di halaman depan.'
    ],
    tips: 'Gunakan tombol switch Desktop dan Mobile di Live Preview agar posisi wajah member tidak terpotong di layar HP maupun komputer.',
    caution: 'Perubahan posisi foto di Hero belum tersimpan ke website sebelum tombol Simpan diklik.'
  },
  {
    id: 'about',
    tabId: 'about',
    title: '6. About Us',
    icon: FaInfoCircle,
    summary: 'Mengatur cerita grup, galeri foto, tautan media, dan kontak.',
    listHeading: 'Bagian yang Bisa Diatur',
    isOrdered: false,
    items: [
      'Cerita & Kontak: ubah teks cerita, judul bagian, dan info kontak manager yang tampil di halaman About Us.',
      'Media: tambahkan atau perbarui foto carousel galeri, link video YouTube, dan link lagu/album Spotify.'
    ],
    tips: 'Gunakan link YouTube dan Spotify yang bersifat publik agar pemutar media bisa langsung tampil di halaman About Us.',
    caution: 'Link video atau lagu yang berstatus private tidak akan muncul di website.'
  },
  {
    id: 'recap',
    tabId: 'recap',
    title: '7. Recap',
    icon: FaChartBar,
    summary: 'Melihat grafik dan ringkasan pemasukan Cheki serta Merch.',
    listHeading: 'Yang Bisa Dilihat',
    isOrdered: false,
    items: [
      'Mode Cheki / Merch: beralih antara ringkasan penjualan tiket Cheki dan penjualan Merchandise.',
      'Filter Event: melihat total pemasukan dan jumlah tiket terjual untuk acara tertentu.',
      'Grafik PO vs OTS: membandingkan jumlah penjualan masing-masing member.'
    ],
    tips: 'Angka di Recap dihitung otomatis dari data pesanan di tab Orders, sehingga akan langsung ikut berubah saat ada order baru atau status diperbarui.',
    caution: 'Pesanan yang masih berstatus Unchecked atau dibatalkan tetap memengaruhi tampilan jika belum dibersihkan.'
  },
  {
    id: 'settings',
    tabId: 'settings',
    title: '8. Settings',
    icon: FaEdit,
    summary: 'Mengatur harga default, QRIS, rekening, sosmed, dan Maintenance.',
    listHeading: 'Pengaturan yang Tersedia',
    isOrdered: false,
    items: [
      'Harga Default: atur tarif dasar PO Member, PO Grup, OTS Member, dan OTS Grup.',
      'Pembayaran Checkout: unggah gambar QRIS dan isi nomor rekening bank untuk halaman Checkout.',
      'Sosial Media & WhatsApp: perbarui tautan Instagram, TikTok, YouTube, X, Discord, dan Channel WhatsApp di footer/kontak.',
      'Mode Maintenance: aktifkan saat website sedang diperbaiki (pengunjung melihat layar perbaikan, admin yang login tetap bisa membuka website).'
    ],
    tips: 'Harga default ini otomatis dipakai untuk semua event reguler, kecuali event spesial yang memakai harga khusus sendiri.',
    caution: 'Pastikan gambar QRIS terbaca jelas saat diuji di halaman Checkout, dan matikan Maintenance jika perbaikan sudah selesai.'
  }
]

const GuideTab = ({ setActiveTab }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSection, setSelectedSection] = useState(null)
  const detailRef = useRef(null)

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setSelectedSection(null)
    }
    if (selectedSection) {
      window.addEventListener('keydown', handleEsc)
      setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 40)
    }
    return () => window.removeEventListener('keydown', handleEsc)
  }, [selectedSection])

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredSections = GUIDE_SECTIONS.filter((sec) => {
    if (!normalizedQuery) return true
    const haystack = [
      sec.title,
      sec.summary,
      sec.listHeading,
      ...sec.items,
      sec.tips,
      sec.caution
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(normalizedQuery)
  })

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Header */}
      <div className="bg-nz-surface backdrop-blur-xl border border-nz-border rounded-2xl p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-nz-primary/20 border border-[#9D26FF]/40 flex items-center justify-center text-nz-primary shrink-0">
              <FaBookOpen className="text-lg" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-nz-text tracking-tight">
                Panduan Website & Dashboard
              </h2>
              <p className="text-[15px] text-nz-text/80 mt-1 leading-relaxed">
                Panduan singkat cara kerja dan pengaturan isi website NOIZE.
              </p>
            </div>
          </div>

          <div className="relative w-full md:w-80 shrink-0">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-nz-muted text-sm pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                if (selectedSection) setSelectedSection(null)
              }}
              placeholder="Cari panduan, mis: OTS, QRIS, stok..."
              className="w-full pl-10 pr-4 py-3 bg-nz-hover border border-nz-border rounded-xl text-[15px] text-nz-text placeholder-zinc-500 focus:outline-none focus:border-[#9D26FF]"
            />
          </div>
        </div>
      </div>

      {/* Wajib Dilakukan & Jangan Dilakukan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-nz-surface border border-emerald-500/30 rounded-2xl p-4 sm:p-5 space-y-2.5 sm:space-y-3 shadow-lg">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-base">
            <FaCheckCircle />
            <span>Wajib Dilakukan</span>
          </div>
          <ul className="space-y-2.5 text-[15px] text-nz-text/85 leading-relaxed">
            {MUST_DO.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-emerald-400 font-bold mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-nz-surface border border-rose-500/25 rounded-2xl p-4 sm:p-5 space-y-2.5 sm:space-y-3 shadow-lg">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-base">
            <FaTimesCircle />
            <span>Jangan Dilakukan</span>
          </div>
          <ul className="space-y-2.5 text-[15px] text-nz-text/85 leading-relaxed">
            {DO_NOT.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-rose-400 font-bold mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Area Konten: Daftar 1 Kolom ATAU Halaman Detail Inline */}
      {selectedSection ? (
        <div ref={detailRef} className="bg-nz-surface border border-[#9D26FF]/40 rounded-2xl p-4 sm:p-6 space-y-5 sm:space-y-6 shadow-xl scroll-mt-4">
          {/* Tombol Kembali + Header Detail */}
          <div className="space-y-4 pb-4 border-b border-nz-border">
            <button
              type="button"
              onClick={() => setSelectedSection(null)}
              className="w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 sm:py-2 rounded-xl bg-nz-hover/60 hover:bg-nz-hover border border-nz-border text-sm font-bold text-nz-text/85 hover:text-nz-text transition"
            >
              <FaArrowLeft className="text-xs" />
              <span>Kembali ke Panduan</span>
            </button>

            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-nz-primary/20 border border-[#9D26FF]/40 flex items-center justify-center text-nz-primary shrink-0">
                <selectedSection.icon className="text-lg" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-nz-text">
                  {selectedSection.title}
                </h3>
                <p className="text-[15px] text-nz-text/80 mt-1 leading-relaxed">
                  {selectedSection.summary}
                </p>
              </div>
            </div>
          </div>

          {/* Bagian 1: Langkah (untuk alur berurutan) ATAU Daftar Fitur/Bagian (untuk pengaturan non-urutan) */}
          <div className="space-y-3">
            <h4 className="text-base font-bold text-nz-text">{selectedSection.listHeading}</h4>
            {selectedSection.isOrdered ? (
              <ol className="space-y-3">
                {selectedSection.items.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-[15px] text-nz-text/85 leading-relaxed">
                    <span className="w-7 h-7 rounded-full bg-nz-primary/20 border border-[#9D26FF]/40 text-nz-primary font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="space-y-2.5">
                {selectedSection.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[15px] text-nz-text/85 leading-relaxed">
                    <span className="text-nz-primary font-bold mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bagian 2 & 3: Tips (Hijau) & Hati-hati (Merah Lembut) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-500/5 border border-emerald-500/25 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-[15px]">
                <FaLightbulb />
                <span>Tips</span>
              </div>
              <p className="text-[15px] text-nz-text/85 leading-relaxed">
                {selectedSection.tips}
              </p>
            </div>

            <div className="bg-rose-500/5 border border-rose-500/25 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-[15px]">
                <FaExclamationTriangle />
                <span>Hati-hati</span>
              </div>
              <p className="text-[15px] text-nz-text/85 leading-relaxed">
                {selectedSection.caution}
              </p>
            </div>
          </div>

          {/* Tombol Buka Menu di Bawah */}
          {setActiveTab && (
            <div className="flex justify-end pt-3 border-t border-nz-border">
              <button
                type="button"
                onClick={() => setActiveTab(selectedSection.tabId)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-xl bg-nz-primary hover:bg-nz-primary-hover text-white text-sm font-bold transition shadow-lg shadow-[#9D26FF]/25"
              >
                <span>Buka Menu {selectedSection.title.replace(/^\d+\.\s*/, '')}</span>
                <FaArrowRight className="text-xs" />
              </button>
            </div>
          )}
        </div>
      ) : filteredSections.length === 0 ? (
        <div className="bg-nz-surface border border-nz-border rounded-2xl p-8 text-center text-nz-muted text-[15px] space-y-2">
          <FaExclamationTriangle className="text-amber-400 text-xl mx-auto" />
          <p>Tidak ada panduan yang cocok dengan &ldquo;{searchQuery}&rdquo;.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredSections.map((section) => {
            const Icon = section.icon
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setSelectedSection(section)}
                className="w-full text-left bg-nz-surface border border-nz-border hover:border-[#9D26FF]/60 rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 shadow-md transition-all hover:bg-nz-surface group"
              >
                <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-nz-primary/15 border border-[#9D26FF]/35 flex items-center justify-center text-nz-primary shrink-0 mt-0.5 sm:mt-0">
                    <Icon className="text-sm" />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 min-w-0">
                    <span className="text-base font-bold text-nz-text group-hover:text-nz-primary transition-colors shrink-0">
                      {section.title}
                    </span>
                    <span className="hidden sm:inline text-zinc-600">—</span>
                    <span className="text-sm sm:text-[15px] text-nz-text/80 leading-snug">
                      {section.summary}
                    </span>
                  </div>
                </div>

                <div className="w-full sm:w-auto pt-2 border-t border-nz-border/60 sm:pt-0 sm:border-t-0 flex justify-end shrink-0">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-nz-primary group-hover:translate-x-0.5 transition-transform">
                    <span>Lihat panduan</span>
                    <FaArrowRight className="text-xs" />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Catatan Kecil di Paling Bawah */}
      <div className="bg-nz-surface/75 border border-nz-border rounded-2xl p-4 sm:p-5 space-y-2 text-[15px] text-nz-text/80 leading-relaxed">
        <p>
          Perubahan di Events, Members, Merchandise, Home, About Us, dan Settings langsung tampil di website publik. Selalu Logout setelah selesai, apalagi di perangkat bersama, dan jangan bagikan login admin ke orang lain.
        </p>
        <p className="text-nz-muted">
          <strong className="text-nz-text/85">Retensi Data (Data lama dihapus otomatis):</strong> foto bukti bayar PO dihapus setelah 1 bulan (30 hari). Event beserta semua data pesanannya dihapus setelah 2 bulan (60 hari) sejak tanggal event. Unduh laporan (PDF/Excel) sebelum waktu itu.
        </p>
      </div>
    </div>
  )
}

export default GuideTab
