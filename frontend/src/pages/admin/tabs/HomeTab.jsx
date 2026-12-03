import React, { useState, useEffect } from 'react'
import api from '../../../lib/api'
import { showToast } from '../../../lib/toast'
import Swal from 'sweetalert2'
import HeroTab from './HeroTab'
import { updateCachedFooterSettings } from '../../../hooks/useFooterSettings'
import { getSpotifyEmbedUrl } from '../../../components/home/NewReleaseSection'
import { fetchSpotifyDetails, parseSpotifyInfo } from '../../../lib/mediaDetector'
import {
  FaEye,
  FaInfoCircle,
  FaQuestionCircle,
  FaStream,
  FaSave,
  FaPlus,
  FaTrash,
  FaEdit,
  FaArrowUp,
  FaArrowDown,
  FaCheck,
  FaTimes,
  FaGripVertical,
  FaSync,
  FaMusic,
  FaUpload,
  FaSpinner,
  FaPlay,
  FaSpotify
} from 'react-icons/fa'

const DEFAULT_WHO_IS_NOIZE = {
  badge: 'ABOUT US',
  title: 'WHO IS NOIZE',
  description: 'NOIZE adalah entitas musik dan performa panggung modern yang menghadirkan energi frekuensi tinggi, memadukan visual panggung dinamis dengan performa audio solid untuk menghubungkan panggung dan komunitas dalam satu frekuensi.',
  button_text: 'LEARN MORE'
}

const DEFAULT_NEW_RELEASE = {
  is_active: true,
  badge: 'NEW RELEASE',
  title: 'Distortion of Harmony',
  subtitle: 'NOIZE • Single',
  cover_url: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02baf89eb11ec7c657805d2da0',
  url: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT'
}

const DEFAULT_FAQ_HEADER = {
  badge: 'FREQUENTLY ASKED',
  title: 'HELP CENTER',
  subtitle: 'Pertanyaan umum seputar jadwal, pemesanan tiket Cheki, dan merchandise NOIZE.'
}

const DEFAULT_FOOTER = {
  description: 'Situs resmi NOIZE. Musik, merchandise resmi, dan sesi Cheki.',
  small_text: 'ãƒŽã‚¤ズ • NOIZE',
  location: 'Jakarta Selatan, Indonesia',
  email: 'contact@noize.official',
  copyright: '© 2026 NOIZE. ALL RIGHTS RESERVED.'
}

const HomeTab = ({ setActiveTab }) => {
  const [activeSubTab, setActiveSubTab] = useState(() => localStorage.getItem('admin_home_subtab') || 'hero')

  const handleSubTabChange = (tabId) => {
    setActiveSubTab(tabId)
    localStorage.setItem('admin_home_subtab', tabId)
  }

  // ==========================================
  // TAB 2: WHO IS NOIZE STATE
  // ==========================================
  const [whoData, setWhoData] = useState(DEFAULT_WHO_IS_NOIZE)
  const [whoLoading, setWhoLoading] = useState(false)
  const [whoSaving, setWhoSaving] = useState(false)

  // ==========================================
  // TAB NEW RELEASE STATE
  // ==========================================
  const [newReleaseData, setNewReleaseData] = useState(DEFAULT_NEW_RELEASE)
  const [newReleaseSaving, setNewReleaseSaving] = useState(false)
  const [uploadingReleaseCover, setUploadingReleaseCover] = useState(false)
  const [detectingSpotifyRelease, setDetectingSpotifyRelease] = useState(false)

  // ==========================================
  // TAB 3: FAQ STATE
  // ==========================================
  const [faqHeader, setFaqHeader] = useState(DEFAULT_FAQ_HEADER)
  const [faqHeaderSaving, setFaqHeaderSaving] = useState(false)
  const [faqs, setFaqs] = useState([])
  const [faqLoading, setFaqLoading] = useState(false)
  const [faqModalOpen, setFaqModalOpen] = useState(false)
  const [editingFaq, setEditingFaq] = useState(null)
  const [faqFormData, setFaqFormData] = useState({ tanya: '', jawab: '', is_active: true })
  const [faqSubmitting, setFaqSubmitting] = useState(false)

  // Drag and drop sorting for FAQ
  const [draggedFaqIdx, setDraggedFaqIdx] = useState(null)
  const [dragOverFaqIdx, setDragOverFaqIdx] = useState(null)

  // ==========================================
  // TAB 4: FOOTER STATE
  // ==========================================
  const [footerData, setFooterData] = useState(DEFAULT_FOOTER)
  const [footerLoading, setFooterLoading] = useState(false)
  const [footerSaving, setFooterSaving] = useState(false)

  // Fetch initial config for tabs 2, 3, 4
  useEffect(() => {
    const fetchHomeConfigs = async () => {
      try {
        setWhoLoading(true)
        setFooterLoading(true)
        const res = await api.get('/config')
        if (res.data.success && res.data.data) {
          const cfg = res.data.data

          // Who is NOIZE
          if (cfg.home_who_is_noize) {
            try {
              const parsed = typeof cfg.home_who_is_noize === 'string'
                ? JSON.parse(cfg.home_who_is_noize)
                : cfg.home_who_is_noize
              setWhoData(prev => ({ ...prev, ...parsed }))
            } catch (_) {}
          }

          // New Release
          if (cfg.home_new_release) {
            try {
              const parsed = typeof cfg.home_new_release === 'string'
                ? JSON.parse(cfg.home_new_release)
                : cfg.home_new_release
              setNewReleaseData(prev => ({ ...prev, ...parsed }))
            } catch (_) {}
          }

          // FAQ Header
          if (cfg.faq_section_settings) {
            try {
              const parsed = typeof cfg.faq_section_settings === 'string'
                ? JSON.parse(cfg.faq_section_settings)
                : cfg.faq_section_settings
              setFaqHeader(prev => ({ ...prev, ...parsed }))
            } catch (_) {}
          }

          // Footer
          if (cfg.footer_settings) {
            try {
              const parsed = typeof cfg.footer_settings === 'string'
                ? JSON.parse(cfg.footer_settings)
                : cfg.footer_settings
              setFooterData(prev => ({ ...prev, ...parsed }))
            } catch (_) {}
          }
        }
      } catch (err) {
        console.error('Failed to fetch home configs:', err)
      } finally {
        setWhoLoading(false)
        setFooterLoading(false)
      }
    }

    fetchHomeConfigs()
  }, [])

  // Fetch FAQs for Tab 3
  const fetchFaqsList = async () => {
    try {
      setFaqLoading(true)
      const res = await api.get('/faqs')
      if (res.data.success) {
        setFaqs(res.data.data || [])
      }
    } catch (err) {
      console.error('Failed to fetch FAQs:', err)
    } finally {
      setFaqLoading(false)
    }
  }

  useEffect(() => {
    if (activeSubTab === 'faq') {
      fetchFaqsList()
    }
  }, [activeSubTab])

  // ==========================================
  // HANDLERS: TAB 2 - WHO IS NOIZE
  // ==========================================
  const handleSaveWho = async (e) => {
    e.preventDefault()
    setWhoSaving(true)
    try {
      await api.patch('/config', {
        home_who_is_noize: JSON.stringify(whoData)
      })
      showToast.success('Pengaturan Who is NOIZE berhasil disimpan!')
    } catch (err) {
      console.error('Error saving Who is NOIZE:', err)
      showToast.error('Gagal menyimpan: ' + (err.response?.data?.error || err.message))
    } finally {
      setWhoSaving(false)
    }
  }

  // ==========================================
  // HANDLERS: TAB NEW RELEASE
  // ==========================================
const handleSaveNewRelease = async (e) => {
    e.preventDefault()
    setNewReleaseSaving(true)
    try {
      const cleanUrl = (newReleaseData.url || '').trim()
      let payload = {
        is_active: newReleaseData.is_active !== false,
        badge: newReleaseData.badge || 'NEW RELEASE',
        url: cleanUrl
      }

      if (cleanUrl && parseSpotifyInfo(cleanUrl)) {
        const details = await fetchSpotifyDetails(cleanUrl)
        if (details) {
          const typeLabel = details.type === 'album' ? 'Album' : details.type === 'playlist' ? 'Playlist' : 'Single'
          payload = {
            ...payload,
            resolved_url: cleanUrl,
            title: details.title || '',
            subtitle: `${details.artist || 'NOIZE'} • ${typeLabel}`,
            cover_url: details.cover_url || ''
          }
        }
      }

      await api.patch('/config', {
        home_new_release: JSON.stringify(payload)
      })
      setNewReleaseData(payload)
      showToast.success('Pengaturan New Release berhasil disimpan!')
    } catch (err) {
      console.error('Error saving New Release:', err)
      showToast.error('Gagal menyimpan: ' + (err.response?.data?.error || err.message))
    } finally {
      setNewReleaseSaving(false)
    }
  }

  const handleUploadReleaseCover = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingReleaseCover(true)
    try {
      const formData = new FormData()
      formData.append('image', file)
      const res = await api.post('/upload/member-image?type=avatars', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (res.data?.success && res.data?.url) {
        setNewReleaseData(prev => ({ ...prev, cover_url: res.data.url }))
        showToast.success('Cover lagu berhasil diupload!')
      } else {
        throw new Error(res.data?.error || 'Upload gagal')
      }
    } catch (err) {
      console.error('Error uploading release cover:', err)
      showToast.error('Gagal upload cover: ' + (err.response?.data?.error || err.message))
    } finally {
      setUploadingReleaseCover(false)
      e.target.value = ''
    }
  }

  const handleReleaseUrlChange = async (url, forceToast = false) => {
    setNewReleaseData(prev => ({ ...prev, url }))
    if (!url || !parseSpotifyInfo(url)) return

    try {
      setDetectingSpotifyRelease(true)
      const details = await fetchSpotifyDetails(url)
      if (details) {
        const typeLabel = details.type === 'album' ? 'Album' : details.type === 'playlist' ? 'Playlist' : 'Single'
        setNewReleaseData(prev => ({
          ...prev,
          url,
          title: details.title || prev.title,
          cover_url: details.cover_url || prev.cover_url,
          subtitle: !prev.subtitle || prev.subtitle.startsWith('NOIZE •')
            ? `${details.artist || 'NOIZE'} • ${typeLabel}`
            : prev.subtitle
        }))
        if (details.title || details.cover_url) {
          showToast.success('Judul & cover otomatis terdeteksi dari Spotify!')
        } else if (forceToast) {
          showToast.error('Metadata Spotify tidak ditemukan untuk link tersebut.')
        }
      }
    } catch (err) {
      console.warn('Spotify auto-detect error:', err)
    } finally {
      setDetectingSpotifyRelease(false)
    }
  }

  // ==========================================
  // HANDLERS: TAB 3 - FAQ
  // ==========================================
  const handleSaveFaqHeader = async (e) => {
    e.preventDefault()
    setFaqHeaderSaving(true)
    try {
      await api.patch('/config', {
        faq_section_settings: JSON.stringify(faqHeader)
      })
      showToast.success('Header section FAQ berhasil disimpan!')
    } catch (err) {
      console.error('Error saving FAQ header:', err)
      showToast.error('Gagal menyimpan header: ' + (err.response?.data?.error || err.message))
    } finally {
      setFaqHeaderSaving(false)
    }
  }

  const handleOpenAddFaq = () => {
    setEditingFaq(null)
    setFaqFormData({ tanya: '', jawab: '', is_active: true })
    setFaqModalOpen(true)
  }

  const handleOpenEditFaq = (faq) => {
    setEditingFaq(faq)
    setFaqFormData({
      tanya: faq.tanya || '',
      jawab: faq.jawab || '',
      is_active: faq.is_active !== false
    })
    setFaqModalOpen(true)
  }

  const handleSubmitFaq = async (e) => {
    e.preventDefault()
    if (!faqFormData.tanya.trim() || !faqFormData.jawab.trim()) {
      showToast.warning('Pertanyaan dan jawaban wajib diisi!')
      return
    }

    setFaqSubmitting(true)
    try {
      if (editingFaq) {
        await api.patch(`/faqs/${editingFaq.id}`, faqFormData)
        showToast.success('FAQ berhasil diperbarui!')
      } else {
        const nextOrder = faqs.length > 0 ? Math.max(...faqs.map(f => f.urutan || 0)) + 1 : 1
        await api.post('/faqs', { ...faqFormData, urutan: nextOrder })
        showToast.success('FAQ baru berhasil ditambahkan!')
      }
      setFaqModalOpen(false)
      fetchFaqsList()
    } catch (err) {
      console.error('Error submitting FAQ:', err)
      showToast.error('Gagal menyimpan FAQ: ' + (err.response?.data?.error || err.message))
    } finally {
      setFaqSubmitting(false)
    }
  }

  const handleDeleteFaq = (faq) => {
    Swal.fire({
      title: 'Hapus Pertanyaan ini?',
      text: `"${faq.tanya}" akan dihapus permanen dari daftar FAQ.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/faqs/${faq.id}`)
          showToast.success('FAQ berhasil dihapus!')
          fetchFaqsList()
        } catch (err) {
          console.error('Error deleting FAQ:', err)
          showToast.error('Gagal menghapus: ' + (err.response?.data?.error || err.message))
        }
      }
    })
  }

  const handleToggleFaqActive = async (faq) => {
    const updatedStatus = !(faq.is_active !== false)
    try {
      await api.patch(`/faqs/${faq.id}`, { is_active: updatedStatus })
      setFaqs(prev => prev.map(f => f.id === faq.id ? { ...f, is_active: updatedStatus } : f))
      showToast.success(updatedStatus ? 'FAQ diaktifkan (tampil di web)' : 'FAQ dinonaktifkan (disembunyikan)')
    } catch (err) {
      console.error('Error toggling FAQ:', err)
      showToast.error('Gagal mengubah status: ' + (err.response?.data?.error || err.message))
    }
  }

  const handleMoveFaq = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= faqs.length) return

    const updated = [...faqs]
    const temp = updated[index]
    updated[index] = updated[targetIndex]
    updated[targetIndex] = temp

    // Re-assign sequential urutan
    const itemsPayload = updated.map((item, idx) => ({
      id: item.id,
      urutan: idx + 1
    }))

    setFaqs(updated)

    try {
      await api.put('/faqs/reorder', { items: itemsPayload })
      showToast.success('Urutan FAQ berhasil diperbarui!')
    } catch (err) {
      console.error('Error reordering FAQs:', err)
      showToast.error('Gagal memperbarui urutan')
      fetchFaqsList()
    }
  }

  const handleFaqDrop = async (e, targetIdx) => {
    e.preventDefault()
    if (draggedFaqIdx === null || draggedFaqIdx === targetIdx) {
      setDraggedFaqIdx(null)
      setDragOverFaqIdx(null)
      return
    }

    const updated = [...faqs]
    const [movedItem] = updated.splice(draggedFaqIdx, 1)
    updated.splice(targetIdx, 0, movedItem)

    const itemsPayload = updated.map((item, idx) => ({
      id: item.id,
      urutan: idx + 1
    }))

    setFaqs(updated)
    setDraggedFaqIdx(null)
    setDragOverFaqIdx(null)

    try {
      await api.put('/faqs/reorder', { items: itemsPayload })
      showToast.success('Urutan FAQ berhasil digeser!')
    } catch (err) {
      console.error('Error reordering FAQs:', err)
      fetchFaqsList()
    }
  }

  // ==========================================
  // HANDLERS: TAB 4 - FOOTER
  // ==========================================
  const handleSaveFooter = async (e) => {
    e.preventDefault()
    setFooterSaving(true)
    try {
      const payload = {
        description: footerData.description || '',
        small_text: footerData.small_text || '',
        location: footerData.location || '',
        email: footerData.email || '',
        copyright: footerData.copyright || ''
      }
      await api.patch('/config', {
        footer_settings: JSON.stringify(payload)
      })
      updateCachedFooterSettings(payload)
      showToast.success('Pengaturan Footer berhasil disimpan!')
    } catch (err) {
      console.error('Error saving footer:', err)
      showToast.error('Gagal menyimpan: ' + (err.response?.data?.error || err.message))
    } finally {
      setFooterSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. MAIN HEADER & TAB NAVIGATION */}
      <div className="bg-nz-bg backdrop-blur-xl border border-nz-border p-5 rounded-2xl shadow-xl space-y-4">
        <div>
          <h1 className="text-xl font-black text-nz-text uppercase tracking-tight">
            HOME
          </h1>
          <p className="text-xs font-semibold text-nz-muted mt-1">
            Atur hero, Who is NOIZE, New Release, FAQ, dan footer.
          </p>
        </div>

        {/* 5 Tabs Selector */}
        <div className="flex items-center gap-2 border-b border-nz-border pb-2 overflow-x-auto">
          {[
            { id: 'hero', label: 'Hero', icon: FaEye },
            { id: 'who_is_noize', label: 'Who is NOIZE', icon: FaInfoCircle },
            { id: 'new_release', label: 'New Release', icon: FaMusic },
            { id: 'faq', label: 'FAQ', icon: FaQuestionCircle },
            { id: 'footer', label: 'Footer', icon: FaStream },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => handleSubTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeSubTab === tab.id
                  ? 'bg-nz-primary text-white shadow-[0_0_15px_rgba(157,38,255,0.4)]'
                  : 'text-nz-muted hover:text-nz-text hover:bg-nz-hover/60'
              }`}
            >
              <tab.icon className="text-sm" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. TAB CONTENT PANELS */}

      {/* â”€â”€ TAB 1: HERO â”€â”€ */}
      {activeSubTab === 'hero' && (
        <HeroTab embedded={true} />
      )}

      {/* â”€â”€ TAB 2: WHO IS NOIZE â”€â”€ */}
      {activeSubTab === 'who_is_noize' && (
        <div className="bg-nz-bg backdrop-blur-xl border border-nz-border p-6 rounded-2xl shadow-xl max-w-4xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-nz-border pb-4">
            <div>
              <h2 className="text-base font-black text-nz-text uppercase tracking-wider">
                Pengaturan Who is NOIZE
              </h2>
              <p className="text-xs text-nz-muted mt-0.5">
                Bagian teaser perkenalan NOIZE pada landing page utama.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveWho}
              disabled={whoSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50 shrink-0"
            >
              <FaSave /> {whoSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>

          <form onSubmit={handleSaveWho} className="space-y-5">
            {/* Label Kecil (Badge) */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Label Kecil (Badge)</label>
                <span className={whoData.badge.length >= 50 ? 'text-red-400' : 'text-nz-muted'}>
                  {whoData.badge.length}/50
                </span>
              </div>
              <input
                type="text"
                maxLength={50}
                value={whoData.badge}
                onChange={(e) => setWhoData(prev => ({ ...prev, badge: e.target.value }))}
                placeholder="ABOUT US"
                className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
              />
            </div>

            {/* Judul Utama */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Judul Section</label>
                <span className={whoData.title.length >= 100 ? 'text-red-400' : 'text-nz-muted'}>
                  {whoData.title.length}/100
                </span>
              </div>
              <input
                type="text"
                maxLength={100}
                value={whoData.title}
                onChange={(e) => setWhoData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="WHO IS NOIZE"
                className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all font-bold"
              />
            </div>

            {/* Paragraf Deskripsi */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Paragraf Deskripsi</label>
                <span className={whoData.description.length >= 500 ? 'text-red-400' : 'text-nz-muted'}>
                  {whoData.description.length}/500
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                value={whoData.description}
                onChange={(e) => setWhoData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Deskripsi singkat seputar NOIZE..."
                className="w-full bg-nz-surface border border-nz-border rounded-xl p-4 text-xs text-nz-text/85 placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all leading-relaxed"
              />
            </div>

            {/* Teks Tombol */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Teks Tombol Aksi</label>
                <span className={whoData.button_text.length >= 50 ? 'text-red-400' : 'text-nz-muted'}>
                  {whoData.button_text.length}/50
                </span>
              </div>
              <input
                type="text"
                maxLength={50}
                value={whoData.button_text}
                onChange={(e) => setWhoData(prev => ({ ...prev, button_text: e.target.value }))}
                placeholder="LEARN MORE"
                className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all uppercase"
              />
            </div>

            <div className="pt-3 border-t border-nz-border flex justify-end">
              <button
                type="submit"
                disabled={whoSaving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50"
              >
                <FaSave /> {whoSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* â”€â”€ TAB NEW RELEASE â”€â”€ */}
      {activeSubTab === 'new_release' && (
        <div className="bg-nz-bg backdrop-blur-xl border border-nz-border p-6 rounded-2xl shadow-xl max-w-4xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-nz-border pb-4">
            <div>
              <h2 className="text-base font-black text-nz-text uppercase tracking-wider">
                Pengaturan New Release (Home)
              </h2>
              <p className="text-xs text-nz-muted mt-0.5">
                Banner rilisan lagu terbaru yang tampil ringkas tepat di atas section Latest News.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveNewRelease}
              disabled={newReleaseSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50 shrink-0"
            >
              <FaSave /> {newReleaseSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>

          <form onSubmit={handleSaveNewRelease} className="space-y-5">
            {/* Toggle Tampilkan */}
            <div className="flex items-center justify-between bg-nz-surface border border-nz-border rounded-xl px-4 py-3">
              <div>
                <p className="text-xs font-bold text-nz-text">Tampilkan di Halaman Home</p>
                <p className="text-[11px] text-nz-muted">Aktifkan untuk menampilkan Spotify New Release di atas Latest News.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={newReleaseData.is_active !== false}
                  onChange={(e) => setNewReleaseData(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-nz-hover peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-nz-primary"></div>
              </label>
            </div>

            {/* Badge / Label */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Label (Badge)</label>
                <span className="text-nz-muted">{(newReleaseData.badge || '').length}/30</span>
              </div>
              <input
                type="text"
                maxLength={30}
                value={newReleaseData.badge}
                onChange={(e) => setNewReleaseData(prev => ({ ...prev, badge: e.target.value }))}
                placeholder="NEW RELEASE"
                className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
              />
            </div>

            {/* Link Spotify */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-nz-muted uppercase block">
                Link Spotify (Track / Album / Playlist)
              </label>
              <input
                type="url"
                required
                value={newReleaseData.url}
                onChange={(e) => setNewReleaseData(prev => ({ ...prev, url: e.target.value }))}
                placeholder="https://open.spotify.com/track/..."
                className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
              />
              <p className="text-[11px] text-nz-muted">
                Cukup paste link Spotify — cover, judul lagu, artis, dan tombol play otomatis tampil dari Spotify.
              </p>
            </div>

            {/* Live Preview */}
            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-bold text-nz-muted uppercase">Preview Tampilan di Home</p>
              {getSpotifyEmbedUrl(newReleaseData.url) ? (
                <div className="rounded-2xl bg-nz-surface border border-nz-border p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-3 sm:w-44 shrink-0">
                    <div className="w-10 h-10 rounded-full bg-[#1DB954]/10 border border-[#1DB954]/30 flex items-center justify-center text-[#1DB954] shrink-0">
                      <FaSpotify className="text-lg" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-nz-primary uppercase tracking-[0.2em]">NOIZE</p>
                      <p className="text-sm font-black text-nz-text uppercase tracking-tight leading-tight">
                        {newReleaseData.badge || 'NEW RELEASE'}
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <iframe
                      src={getSpotifyEmbedUrl(newReleaseData.url)}
                      width="100%"
                      height="152"
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      title="Spotify Preview"
                      className="rounded-xl block w-full"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-nz-surface border border-amber-500/30 px-4 py-3 text-xs text-amber-400">
                  Masukkan link Spotify yang valid (contoh: https://open.spotify.com/track/...) untuk melihat preview.
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={newReleaseSaving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50"
              >
                <FaSave /> {newReleaseSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* â”€â”€ TAB 3: FAQ â”€â”€ */}
      {activeSubTab === 'faq' && (
        <div className="space-y-6 max-w-5xl">
          {/* Header FAQ Settings */}
          <div className="bg-nz-bg backdrop-blur-xl border border-nz-border p-6 rounded-2xl shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-nz-border pb-4">
              <div>
                <h2 className="text-base font-black text-nz-text uppercase tracking-wider">
                  Header Section FAQ
                </h2>
                <p className="text-xs text-nz-muted mt-0.5">
                  Label, judul, dan subtitle FAQ di landing page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveFaqHeader}
                disabled={faqHeaderSaving}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50 shrink-0"
              >
                <FaSave /> {faqHeaderSaving ? 'Menyimpan...' : 'Simpan Header FAQ'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                  <label>Label Kecil (Badge)</label>
                  <span className={faqHeader.badge.length >= 50 ? 'text-red-400' : 'text-nz-muted'}>
                    {faqHeader.badge.length}/50
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={50}
                  value={faqHeader.badge}
                  onChange={(e) => setFaqHeader(prev => ({ ...prev, badge: e.target.value }))}
                  placeholder="FREQUENTLY ASKED"
                  className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                  <label>Judul Section</label>
                  <span className={faqHeader.title.length >= 100 ? 'text-red-400' : 'text-nz-muted'}>
                    {faqHeader.title.length}/100
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={100}
                  value={faqHeader.title}
                  onChange={(e) => setFaqHeader(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="HELP CENTER"
                  className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all font-bold"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                  <label>Subtitle / Deskripsi Singkat</label>
                  <span className={faqHeader.subtitle.length >= 250 ? 'text-red-400' : 'text-nz-muted'}>
                    {faqHeader.subtitle.length}/250
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={250}
                  value={faqHeader.subtitle}
                  onChange={(e) => setFaqHeader(prev => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="Pertanyaan umum seputar jadwal..."
                  className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text/85 placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
                />
              </div>
            </div>
          </div>

          {/* FAQ Item List */}
          <div className="bg-nz-bg backdrop-blur-xl border border-nz-border p-6 rounded-2xl shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-nz-border pb-4">
              <div>
                <h2 className="text-base font-black text-nz-text uppercase tracking-wider">
                  Daftar Pertanyaan FAQ ({faqs.length})
                </h2>
                <p className="text-xs text-nz-muted mt-0.5">
                  Atur urutan, edit konten, atau toggle aktif/sembunyi per item.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddFaq}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all shrink-0"
              >
                <FaPlus /> Tambah Pertanyaan
              </button>
            </div>

            {faqLoading ? (
              <div className="py-12 text-center text-nz-muted flex items-center justify-center gap-3">
                <FaSync className="animate-spin text-nz-primary" />
                <span className="text-xs font-bold">Memuat daftar FAQ...</span>
              </div>
            ) : faqs.length === 0 ? (
              <div className="py-12 text-center text-nz-muted border border-dashed border-nz-border rounded-xl">
                <p className="text-xs font-bold">Belum ada pertanyaan FAQ.</p>
                <button
                  onClick={handleOpenAddFaq}
                  className="mt-3 px-4 py-2 rounded-lg bg-nz-primary/20 text-nz-primary hover:bg-nz-primary/30 text-xs font-bold transition-all"
                >
                  + Buat FAQ Pertama
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {faqs.map((faq, idx) => {
                  const isActive = faq.is_active !== false
                  return (
                    <div
                      key={faq.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedFaqIdx(idx)
                        e.dataTransfer.effectAllowed = 'move'
                        e.dataTransfer.setData('text/plain', idx)
                      }}
                      onDragOver={(e) => {
                        e.preventDefault()
                        if (dragOverFaqIdx !== idx) setDragOverFaqIdx(idx)
                      }}
                      onDrop={(e) => handleFaqDrop(e, idx)}
                      onDragEnd={() => {
                        setDraggedFaqIdx(null)
                        setDragOverFaqIdx(null)
                      }}
                      className={`p-4 rounded-xl border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        dragOverFaqIdx === idx ? 'border-[#9D26FF] bg-nz-hover' : 'border-nz-border bg-nz-surface hover:border-nz-border'
                      }`}
                    >
                      {/* Left: Drag grip, Order & Question Info */}
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5 text-nz-muted">
                          <FaGripVertical className="cursor-grab active:cursor-grabbing text-xs hover:text-nz-text" />
                          <span className="text-[10px] font-mono font-bold text-zinc-600">
                            #{idx + 1}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span 
                              className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                isActive 
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                                  : 'bg-zinc-500/10 text-nz-muted border-zinc-500/30'
                              }`}
                            >
                              {isActive ? 'Aktif' : 'Disembunyikan'}
                            </span>
                            <h3 className="text-xs sm:text-sm font-bold text-nz-text truncate">
                              {faq.tanya}
                            </h3>
                          </div>
                          <p className="text-xs text-nz-muted line-clamp-2 leading-relaxed font-normal">
                            {faq.jawab}
                          </p>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 shrink-0 self-end md:self-center border-t md:border-t-0 border-nz-border/60 pt-2 md:pt-0">
                        {/* Up / Down Reorder */}
                        <div className="flex items-center gap-1 border border-nz-border rounded-lg p-0.5 bg-nz-bg">
                          <button
                            type="button"
                            onClick={() => handleMoveFaq(idx, 'up')}
                            disabled={idx === 0}
                            title="Pindah ke atas"
                            className="w-7 h-7 rounded flex items-center justify-center text-nz-muted hover:text-nz-text hover:bg-nz-hover disabled:opacity-30 transition-all text-xs"
                          >
                            <FaArrowUp />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveFaq(idx, 'down')}
                            disabled={idx === faqs.length - 1}
                            title="Pindah ke bawah"
                            className="w-7 h-7 rounded flex items-center justify-center text-nz-muted hover:text-nz-text hover:bg-nz-hover disabled:opacity-30 transition-all text-xs"
                          >
                            <FaArrowDown />
                          </button>
                        </div>

                        {/* Toggle Active Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleFaqActive(faq)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                            isActive
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                              : 'bg-zinc-500/10 border-zinc-500/30 text-nz-muted hover:bg-zinc-500/20'
                          }`}
                        >
                          {isActive ? 'Aktif' : 'Sembunyi'}
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEditFaq(faq)}
                          className="w-8 h-8 rounded-lg bg-nz-hover/60 border border-nz-border text-nz-text/80 hover:text-nz-text hover:bg-nz-hover flex items-center justify-center text-xs transition-all"
                          title="Edit FAQ"
                        >
                          <FaEdit />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteFaq(faq)}
                          className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:text-red-300 hover:bg-red-500/20 flex items-center justify-center text-xs transition-all"
                          title="Hapus FAQ"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* â”€â”€ TAB 4: FOOTER â”€â”€ */}
      {activeSubTab === 'footer' && (
        <div className="bg-nz-bg backdrop-blur-xl border border-nz-border p-6 rounded-2xl shadow-xl max-w-4xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-nz-border pb-4">
            <div>
              <h2 className="text-base font-black text-nz-text uppercase tracking-wider">
                Pengaturan Footer Global
              </h2>
              <p className="text-xs text-nz-muted mt-0.5">
                Berlaku di seluruh halaman website. Field kosong otomatis tidak dirender.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveFooter}
              disabled={footerSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50 shrink-0"
            >
              <FaSave /> {footerSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>

          <form onSubmit={handleSaveFooter} className="space-y-5">
            {/* 1. Deskripsi di bawah logo */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Deskripsi Singkat (di bawah logo)</label>
                <span className={footerData.description.length >= 200 ? 'text-red-400' : 'text-nz-muted'}>
                  {footerData.description.length}/200
                </span>
              </div>
              <textarea
                rows={2}
                maxLength={200}
                value={footerData.description}
                onChange={(e) => setFooterData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Situs resmi NOIZE. Musik, merchandise resmi, dan sesi Cheki."
                className="w-full bg-nz-surface border border-nz-border rounded-xl p-3 text-xs text-nz-text/85 placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
              />
            </div>

            {/* 2. Teks kecil di bawahnya */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Teks Kecil Brand (Opsional)</label>
                <span className={footerData.small_text.length >= 50 ? 'text-red-400' : 'text-nz-muted'}>
                  {footerData.small_text.length}/50
                </span>
              </div>
              <input
                type="text"
                maxLength={50}
                value={footerData.small_text}
                onChange={(e) => setFooterData(prev => ({ ...prev, small_text: e.target.value }))}
                placeholder="ãƒŽã‚¤ズ • NOIZE"
                className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
              />
            </div>

            {/* 3. Lokasi & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                  <label>Lokasi Venue / Base</label>
                  <span className={footerData.location.length >= 100 ? 'text-red-400' : 'text-nz-muted'}>
                    {footerData.location.length}/100
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={100}
                  value={footerData.location}
                  onChange={(e) => setFooterData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Jakarta Selatan, Indonesia"
                  className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                  <label>Email Kontak</label>
                  <span className={footerData.email.length >= 100 ? 'text-red-400' : 'text-nz-muted'}>
                    {footerData.email.length}/100
                  </span>
                </div>
                <input
                  type="email"
                  maxLength={100}
                  value={footerData.email}
                  onChange={(e) => setFooterData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="contact@noize.official"
                  className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all"
                />
              </div>
            </div>

            {/* 4. Tautan Media Sosial Helper Note */}
            <div className="p-3.5 rounded-xl bg-nz-hover border border-nz-border text-xs text-nz-text/80 flex items-center justify-between gap-3">
              <span>
                Link sosial media diatur di menu{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab && setActiveTab('settings')}
                  className="text-nz-primary hover:text-[#b44fff] font-bold underline underline-offset-2 transition-colors cursor-pointer"
                >
                  Settings
                </button>
                .
              </span>
            </div>

            {/* 5. Copyright Text */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between items-center text-[11px] font-bold text-nz-muted uppercase">
                <label>Teks Copyright</label>
                <span className={footerData.copyright.length >= 100 ? 'text-red-400' : 'text-nz-muted'}>
                  {footerData.copyright.length}/100
                </span>
              </div>
              <input
                type="text"
                maxLength={100}
                value={footerData.copyright}
                onChange={(e) => setFooterData(prev => ({ ...prev, copyright: e.target.value }))}
                placeholder="© 2026 NOIZE. ALL RIGHTS RESERVED."
                className="w-full bg-nz-surface border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all font-mono"
              />
            </div>

            <div className="pt-3 border-t border-nz-border flex justify-end">
              <button
                type="submit"
                disabled={footerSaving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50"
              >
                <FaSave /> {footerSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* â”€â”€ MODAL: TAMBAH / EDIT FAQ â”€â”€ */}
      {faqModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-nz-surface border border-nz-border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-nz-border pb-3">
              <h3 className="text-sm font-bold text-nz-text uppercase tracking-wider">
                {editingFaq ? 'Edit Pertanyaan FAQ' : 'Tambah Pertanyaan FAQ'}
              </h3>
              <button
                type="button"
                onClick={() => setFaqModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-nz-hover/60 hover:bg-nz-hover text-nz-muted hover:text-nz-text flex items-center justify-center transition-all"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmitFaq} className="space-y-4">
              {/* Pertanyaan */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold text-nz-muted uppercase">
                  <label>Pertanyaan</label>
                  <span className={faqFormData.tanya.length >= 300 ? 'text-red-400' : 'text-nz-muted'}>
                    {faqFormData.tanya.length}/300
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={300}
                  required
                  value={faqFormData.tanya}
                  onChange={(e) => setFaqFormData(prev => ({ ...prev, tanya: e.target.value }))}
                  placeholder="e.g. Bagaimana cara memesan tiket Cheki?"
                  className="w-full bg-nz-bg border border-nz-border rounded-xl px-4 py-2.5 text-xs text-nz-text placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all font-semibold"
                />
              </div>

              {/* Jawaban */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold text-nz-muted uppercase">
                  <label>Jawaban</label>
                  <span className={faqFormData.jawab.length >= 1000 ? 'text-red-400' : 'text-nz-muted'}>
                    {faqFormData.jawab.length}/1000
                  </span>
                </div>
                <textarea
                  rows={4}
                  maxLength={1000}
                  required
                  value={faqFormData.jawab}
                  onChange={(e) => setFaqFormData(prev => ({ ...prev, jawab: e.target.value }))}
                  placeholder="Tuliskan jawaban yang jelas dan lengkap..."
                  className="w-full bg-nz-bg border border-nz-border rounded-xl p-3 text-xs text-nz-text/85 placeholder-zinc-600 focus:outline-none focus:border-[#9D26FF] transition-all leading-relaxed"
                />
              </div>

              {/* Toggle Aktif */}
              <div className="flex items-center gap-3 pt-1">
                <input
                  type="checkbox"
                  id="faq_is_active"
                  checked={faqFormData.is_active}
                  onChange={(e) => setFaqFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="w-4 h-4 rounded bg-nz-bg border-nz-border text-nz-primary focus:ring-[#9D26FF]"
                />
                <label htmlFor="faq_is_active" className="text-xs font-bold text-nz-text/80 cursor-pointer">
                  Tampilkan di Website (Aktif)
                </label>
              </div>

              <div className="pt-3 border-t border-nz-border flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setFaqModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-nz-muted hover:text-nz-text bg-nz-hover/60 hover:bg-nz-hover transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={faqSubmitting}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-white bg-nz-primary hover:bg-nz-primary-hover shadow-[0_0_15px_rgba(157,38,255,0.4)] transition-all disabled:opacity-50"
                >
                  <FaCheck /> {faqSubmitting ? 'Menyimpan...' : (editingFaq ? 'Simpan Perubahan' : 'Tambah FAQ')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomeTab
