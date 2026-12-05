import { useState, useEffect } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import AboutCarousel, { normalizeSlides } from '../components/about/AboutCarousel'
import MemberKtpCard from '../components/about/MemberKtpCard'
import SpotifySection from '../components/about/SpotifySection'
import YouTubeSection from '../components/about/YouTubeSection'
import StoryNewsSection from '../components/about/StoryNewsSection'
import ManagerContactSection from '../components/about/ManagerContactSection'
import JoinTheNoizeBanner from '../components/about/JoinTheNoizeBanner'
import SectionBackdrop from '../components/ui/SectionBackdrop'
import KineticMarquee from '../components/ui/KineticMarquee'
import { getAssetPath } from '../lib/pathUtils'
import api from '../lib/api'

// Fallback members if network/API fails (Urut dari Gen 1)
const DEFAULT_MEMBERS = [
  {
    member_id: 'iu',
    nama_panggung: 'Iu',
    tagline: '1st Generation',
    tanggal_lahir: '23 Juli',
    hobi: 'Modelling & Watching Korean dramas',
    instagram: '@ttreshy',
    jikoshoukai: 'Visual & Center of NOIZE (1st Generation).',
    image_url: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269664212_image_processing20260824_4000925_1cs3o3m_png.webp'
  },
  {
    member_id: 'shin',
    nama_panggung: 'Shin',
    tagline: '3rd Generation',
    tanggal_lahir: '14 September',
    hobi: 'Singing, Dancing, Drawing, Editing',
    instagram: '@ss.shin_',
    jikoshoukai: '3rd Generation of NOIZE. Singing, Dancing, Drawing, Editing.',
    image_url: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269529780_image_processing20260824_4009109_122is0d_png.webp'
  },
  {
    member_id: 'chivy',
    nama_panggung: 'Chivy',
    tagline: '4th Generation',
    tanggal_lahir: '25 Januari',
    hobi: 'Listening music, Wotagei, Watching Concert',
    instagram: '@catieffy',
    jikoshoukai: 'Lead Vocal of NOIZE (4th Generation).',
    image_url: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269698071_image_processing20260824_4011149_1iezoq8_png.webp'
  },
  {
    member_id: 'yuna',
    nama_panggung: 'Yuna',
    tagline: '5th Generation',
    tanggal_lahir: '9 Februari',
    hobi: 'Gaming',
    instagram: '@fyuninaa09',
    jikoshoukai: '"Dancing In The Moonlight" Hallo kims!! it\'s Yuna or Nina!!',
    image_url: 'https://gyrzipnfnxvccakeejky.supabase.co/storage/v1/object/public/members/avatars/1795269425434_image_processing20260824_4008041_bjfgi1_png.webp'
  }
]

const DEFAULT_STORY_TEXT = {
  header_title: 'ABOUT NOIZE',
  header_subtitle: 'OFFICIAL MUSIC PROJECT & STAGE PERFORMANCE',
  p1: 'NOIZE adalah entitas eksplorasi musik dan panggung kreatif yang membawakan gelombang energi berfrekuensi tinggi yang memadukan distorsi suara elektronik dengan harmoni vokal khas para member.',
  p2: 'Terlahir dari visi untuk mendobrak batas panggung konvensional, NOIZE menghadirkan pengalaman audio-visual yang imersif di setiap penampilan langsung. Menggabungkan aransemen audio solid, koreografi panggung dinamis, dan identitas visual yang tegas, NOIZE mengajak setiap penonton untuk merasakan detak musik yang lebih dalam.',
  p3: 'Melalui karya musik orisinal, perilisan merchandise eksklusif, serta sesi interaksi personal Cheki, NOIZE mendedikasikan panggungnya untuk membangun koneksi sejati antara idol dan komunitas pendengar dalam satu resonansi yang tak terpisahkan.',
  members_badge: 'RESIDENT IDOLS',
  members_title: 'MEMBER PROFILES',
  members_subtitle: 'Kartu identitas resmi seluruh idol NOIZE. Seluruh data biodata langsung tertera di kartu identitas resmi.',
  spotify_badge: 'SPOTIFY RELEASES',
  spotify_title: 'NOIZE TRACKS',
  spotify_subtitle: 'Dengarkan karya audio orisinal, single panggung, dan aransemen resmi NOIZE di Spotify.',
  youtube_badge: 'YOUTUBE SHOWCASE',
  youtube_title: 'OFFICIAL VIDEOS',
  youtube_subtitle: 'Saksikan video musik resmi, dokumentasi panggung, dan konten visual terbaru NOIZE.',
  news_badge: 'LATEST UPDATES',
  news_title: 'NOIZE NEWS',
  news_subtitle: 'Kabar dan pengumuman resmi mengenai aktivitas, jadwal, dan rilisan NOIZE.',
  join_title: 'JOIN THE NOIZE',
  join_subtitle: 'Ikuti rilisan lagu terbaru dan agenda panggung NOIZE melalui media sosial resmi kami.',
  cp_badge: 'MANAGEMENT & BOOKING',
  cp_title: 'OFFICIAL CONTACT PERSON',
  cp_subtitle: 'Hubungi manajemen resmi NOIZE untuk jadwal panggung, kolaborasi event, sponsorship, atau urusan kerja sama lainnya.',
  cp_manager_name: 'NOIZE Official Management',
  cp_whatsapp: '+62 812-3456-7890',
  cp_email: 'contact@noize.official',
  cp_instagram: '',
  cp_note: 'Kontak untuk penawaran live stage, sponsorship, dan kerja sama.'
}

const StoryPage = () => {
  const [members, setMembers] = useState(DEFAULT_MEMBERS)
  const [spotifyTracks, setSpotifyTracks] = useState([])
  const [youtubeVideos, setYoutubeVideos] = useState([])
  const [carouselSlides, setCarouselSlides] = useState([])
  const [newsItems, setNewsItems] = useState(null)
  const [storyText, setStoryText] = useState(DEFAULT_STORY_TEXT)
  const [groupChekiImage, setGroupChekiImage] = useState('')

  // Admin-managed Group Cheki image, same source as ChekiSection's GROUP CHEKI banner.
  const fallbackCarouselImage = normalizeSlides(carouselSlides).find(slide => slide?.image)?.image
  const storyGroupImage = getAssetPath(groupChekiImage || fallbackCarouselImage || '/noize-logo.png')

  useEffect(() => {
    // Deep-link support: /story#news scrolls to the newsroom, otherwise start at top.
    if (window.location.hash === '#news') {
      document.getElementById('news')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo(0, 0)
    }
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [membersRes, configRes] = await Promise.allSettled([
        api.get(`/members?t=${Date.now()}`),
        api.get(`/config?t=${Date.now()}`)
      ])

      if (membersRes.status === 'fulfilled' && membersRes.value.data.success) {
        const allMembers = membersRes.value.data.data || []
        const groupRow = allMembers.find(m => m.member_id === 'group')
        if (groupRow) {
          setGroupChekiImage(groupRow.image_url || '')
        }
        const dbMembers = allMembers
          .filter(m => m.member_id !== 'group' && m.hadir !== false)
          .sort((a, b) => {
            const genA = parseInt((a.tagline || '').match(/\d+/)?.[0] || '999', 10)
            const genB = parseInt((b.tagline || '').match(/\d+/)?.[0] || '999', 10)
            if (genA !== genB) return genA - genB
            return (a.order_index ?? 0) - (b.order_index ?? 0)
          })
        if (dbMembers.length > 0) {
          setMembers(dbMembers)
        }
      }

      if (configRes.status === 'fulfilled' && configRes.value.data.success) {
        const cfg = configRes.value.data.data || {}
        if (cfg.spotify_tracks) {
          try {
            const parsed = typeof cfg.spotify_tracks === 'string' ? JSON.parse(cfg.spotify_tracks) : cfg.spotify_tracks
            if (Array.isArray(parsed) && parsed.length > 0) setSpotifyTracks(parsed)
          } catch (_) {}
        }
        if (cfg.youtube_videos) {
          try {
            const parsed = typeof cfg.youtube_videos === 'string' ? JSON.parse(cfg.youtube_videos) : cfg.youtube_videos
            if (Array.isArray(parsed) && parsed.length > 0) setYoutubeVideos(parsed)
          } catch (_) {}
        }
        if (cfg.about_carousel !== undefined) {
          setCarouselSlides(normalizeSlides(cfg.about_carousel))
        }
        if (cfg.about_news !== undefined) {
          try {
            const parsed = typeof cfg.about_news === 'string' ? JSON.parse(cfg.about_news) : cfg.about_news
            if (Array.isArray(parsed)) setNewsItems(parsed)
          } catch (_) {}
        }
        if (cfg.about_story_text) {
          try {
            const parsed = typeof cfg.about_story_text === 'string' ? JSON.parse(cfg.about_story_text) : cfg.about_story_text
            if (parsed && typeof parsed === 'object') {
              setStoryText(prev => ({ ...prev, ...parsed }))
            }
          } catch (_) {}
        }
      }
    } catch (err) {
      console.warn('Error loading story page data:', err)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--pub-bg)] text-[var(--pub-fg)] overflow-x-hidden relative">
      <Header />

      {/* 1. SPLIT EDITORIAL PROFILE HERO */}
      <section className="pt-16 bg-[var(--pub-bg)] relative z-10 overflow-x-clip">
        <SectionBackdrop variant="signal-trace" />
        <AboutCarousel
          slides={carouselSlides}
          title={storyText.header_title || 'ABOUT NOIZE'}
          subtitle={storyText.header_subtitle}
        />
      </section>

      {/* 2. MANIFESTO — OUR STORY */}
      <section className="bg-[var(--pub-bg)] border-b border-[var(--pub-border)] relative z-10 overflow-x-clip">
        <SectionBackdrop variant="signal-trace" />
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 py-16 md:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left: admin-managed Group Cheki photo */}
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-[#9333EA] block mb-4">
                02 // OUR STORY
              </span>

              <div className="w-full aspect-[4/3] overflow-hidden rounded-none border border-[var(--pub-border)] bg-[var(--pub-surface)]">
                <img
                  src={storyGroupImage}
                  alt="NOIZE group cheki"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = getAssetPath('/noize-logo.png')
                  }}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="flex items-center justify-between pt-3 mt-3 text-[11px] font-mono uppercase tracking-widest text-[var(--pub-muted)] border-t border-[var(--pub-border)]">
                <span className="shrink-0">OFFICIAL GROUP</span>
                <span className="truncate ml-4">NOIZE</span>
              </div>
            </div>

            {/* Right: story paragraphs */}
            <div className="lg:col-span-7 space-y-6 text-base md:text-lg leading-relaxed text-[var(--pub-fg)]">
              {storyText.p1 && <p>{storyText.p1}</p>}
              {storyText.p2 && <p>{storyText.p2}</p>}
              {storyText.p3 && <p>{storyText.p3}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* 3. MEMBER PROFILES */}
      <section className="py-20 md:py-28 bg-[#F4F4F5] text-[#09090B] border-b border-black/15 relative z-20 overflow-x-clip">
        <SectionBackdrop variant="blueprint-arcs" />
        <span
          aria-hidden="true"
          className="pointer-events-none select-none hidden md:block absolute top-2 right-0 pub-text-stroke-dark opacity-20 font-display text-[7rem] leading-none font-bold tracking-tighter uppercase"
        >
          RESIDENT IDOLS
        </span>
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end border-b border-black/15 pb-6 mb-10">
            <div className="lg:col-span-7">
              <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-black/50 block mb-2 uppercase">
                {storyText.members_badge || 'RESIDENT IDOLS'}
              </span>
              <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] uppercase leading-[0.95]">
                {storyText.members_title || 'MEMBER PROFILES'}
                <span className="text-[#9333EA]">.</span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm text-black/60 leading-relaxed">
              {storyText.members_subtitle || 'Kartu identitas resmi seluruh idol NOIZE. Seluruh data biodata langsung tertera di kartu identitas resmi.'}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 sm:gap-x-7 gap-y-10">
            {members.map((member, idx) => (
              <MemberKtpCard key={member.id || member.member_id || idx} member={member} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. OFFICIAL VIDEOS */}
      <YouTubeSection videos={youtubeVideos} customText={storyText} />

      {/* 5. SPOTIFY SHOWCASE + ATTACHED SOCIAL BAR */}
      <SpotifySection tracks={spotifyTracks} customText={storyText} />
      <JoinTheNoizeBanner customText={storyText} />

      {/* 6. NEWS SECTION */}
      <StoryNewsSection customText={storyText} news={newsItems} />

      {/* 7. CONTACT PERSON / BOOKING */}
      <ManagerContactSection customText={storyText} />

      <KineticMarquee
        size="lg"
        variant="outline"
        items={['MEET THE NOIZE', 'MEMBERS & MILESTONES', 'BEHIND THE STAGE', 'SINCE DAY ONE']}
      />

      <Footer />
    </div>
  )
}

export default StoryPage
