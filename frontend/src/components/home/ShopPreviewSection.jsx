import { useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FaArrowRight } from 'react-icons/fa'
import api from '../../lib/api'
import SectionBackdrop from '../ui/SectionBackdrop'

const ShopPreviewSection = ({
  merchPreview = [],
  shopMembers = [],
  groupMember = null,
  siteConfig = null,
  navigate,
  getAssetPath
}) => {
  const shouldReduceMotion = useReducedMotion()
  const [configData, setConfigData] = useState(siteConfig || null)
  const [activeGroupMember, setActiveGroupMember] = useState(groupMember || null)
  const [randomMembers, setRandomMembers] = useState([])

  // Database merchandise state (fresh fetch with cache-busting)
  const [products, setProducts] = useState(merchPreview || [])
  const [loadingProducts, setLoadingProducts] = useState(!merchPreview || merchPreview.length === 0)

  // Fetch fresh merchandise from Supabase backend
  useEffect(() => {
    let isMounted = true
    api.get(`/merchandise?available=true&t=${Date.now()}`)
      .then(res => {
        if (isMounted && res.data?.success && Array.isArray(res.data.data)) {
          const sorted = res.data.data
            .sort((a, b) => (a.urutan ?? 99) - (b.urutan ?? 99))
            .slice(0, 4)
          setProducts(sorted)
        }
      })
      .catch(err => {
        console.warn('Failed to fetch merchandise preview:', err)
      })
      .finally(() => {
        if (isMounted) setLoadingProducts(false)
      })

    return () => { isMounted = false }
  }, [])

  // Fetch fresh config from backend (with cache busting)
  useEffect(() => {
    api.get(`/config?t=${Date.now()}`)
      .then(res => {
        if (res.data.success && res.data.data) {
          setConfigData(res.data.data)
        }
      })
      .catch(() => {})

    // Fallback fetch group member if not provided via props
    if (!groupMember) {
      api.get(`/members?t=${Date.now()}`)
        .then(res => {
          if (res.data.success && res.data.data) {
            const grp = res.data.data.find(m => m.member_id === 'group')
            if (grp) setActiveGroupMember(grp)
          }
        })
        .catch(() => {})
    }
  }, [groupMember])

  // Randomize 2 unique members on mount / when shopMembers update
  useEffect(() => {
    const pool = (shopMembers || []).filter(m => m.member_id !== 'group' && m.hadir !== false)
    if (pool.length === 0) return
    if (pool.length <= 2) {
      setRandomMembers(pool)
      return
    }
    const shuffled = [...pool]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    setRandomMembers(shuffled.slice(0, 2))
  }, [shopMembers])

  const getShopPhoto = (member, fallbackId) => {
    if (member?.is_secret) {
      if (member.silhouette_image_url) {
        if (member.silhouette_image_url.startsWith('http://') || member.silhouette_image_url.startsWith('https://')) return member.silhouette_image_url
        if (member.silhouette_image_url.startsWith('/')) return getAssetPath(member.silhouette_image_url)
        return getAssetPath(`/images/members/${member.silhouette_image_url}`)
      }
      return getAssetPath('/images/members/placeholder.svg')
    }
    if (member?.shop_image_url) {
      if (member.shop_image_url.startsWith('http://') || member.shop_image_url.startsWith('https://')) return member.shop_image_url
      if (member.shop_image_url.startsWith('/')) return getAssetPath(member.shop_image_url)
      return getAssetPath(`/images/shop/${member.shop_image_url}`)
    }
    if (member?.image_url && (member.image_url.startsWith('http://') || member.image_url.startsWith('https://'))) {
      return member.image_url
    }
    const clean = member?.member_id ? String(member.member_id).toLowerCase().replace(/[^a-z0-9]/g, '') : fallbackId
    return getAssetPath(`/images/shop/${clean}.webp`)
  }

  const getGroupPhoto = () => {
    const grp = activeGroupMember || groupMember
    if (grp?.shop_image_url) return grp.shop_image_url
    if (grp?.image_url) return grp.image_url
    return getAssetPath('/noize-logo.png')
  }

  // Fallback for initial render before random selection resolves
  const effectiveMembers = randomMembers.length > 0
    ? randomMembers
    : (shopMembers || []).filter(m => m.member_id !== 'group').slice(0, 2)

  const memberLeft = effectiveMembers[0]
  const memberRight = effectiveMembers[1] || effectiveMembers[0]

  // Formatter harga IDR
  const formatPrice = (val) => {
    if (val === undefined || val === null || val === '') return 'IDR —'
    const str = String(val).replace(/\D/g, '')
    if (!str) return 'IDR —'
    const num = parseInt(str, 10)
    if (isNaN(num) || num <= 0) return 'IDR —'
    return `IDR ${num.toLocaleString('id-ID')}`
  }

  const rawGrupPrice = configData?.harga_cheki_grup ?? siteConfig?.harga_cheki_grup
  const rawMemberPrice = configData?.harga_cheki_per_member ?? siteConfig?.harga_cheki_per_member

  const formattedHargaGrup = formatPrice(rawGrupPrice)
  const formattedHargaMember = formatPrice(rawMemberPrice)
  const merchCount = products.length

  const fallbackImage = (e) => {
    e.target.onerror = null
    e.target.src = getAssetPath('/noize-logo.png')
  }

  return (
    <section id="shop" className="py-20 bg-[#F4F4F5] text-[#09090B] relative overflow-x-clip border-t border-black/15">
      <SectionBackdrop variant="blueprint-arcs" />
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 relative z-10">

        {/* Flagship editorial showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

          {/* Left: crisp frameless cheki stage */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 bg-[#FFFFFF] border border-black/15 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-black/50">
                MEMBER &amp; GROUP CHEKI
              </span>
              <span className="font-mono text-[10px] text-black/40 uppercase tracking-wider">01 / 02</span>
            </div>

            <div className="relative aspect-[4/3] w-full bg-[#E4E4E7] border border-black/10 overflow-hidden p-4">
              <div className="relative w-full h-full flex items-center justify-center gap-2 sm:gap-3">
                {memberLeft && (
                  <div className="w-1/3 -rotate-3 bg-white p-1.5 border border-black/10">
                    <div className="w-full aspect-[4/5] bg-[#F4F4F5] overflow-hidden">
                      <img
                        src={getShopPhoto(memberLeft, 'left')}
                        alt={memberLeft.nama_panggung || 'Member'}
                        className="w-full h-full object-cover object-top"
                        onError={fallbackImage}
                      />
                    </div>
                  </div>
                )}

                <div className="w-2/5 z-10 bg-white p-1.5 border border-black/10 shadow-none">
                  <div className="w-full aspect-[4/5] bg-[#F4F4F5] overflow-hidden">
                    <img
                      src={getGroupPhoto()}
                      alt="GROUP CHEKI"
                      className="w-full h-full object-cover object-center"
                      onError={fallbackImage}
                    />
                  </div>
                  <div className="h-5 flex items-center justify-center">
                    <p className="text-[8px] sm:text-[9px] font-bold text-center text-[#09090B] uppercase tracking-wider font-mono select-none truncate">
                      GROUP CHEKI
                    </p>
                  </div>
                </div>

                {memberRight && (
                  <div className="w-1/3 rotate-3 bg-white p-1.5 border border-black/10">
                    <div className="w-full aspect-[4/5] bg-[#F4F4F5] overflow-hidden">
                      <img
                        src={getShopPhoto(memberRight, 'right')}
                        alt={memberRight.nama_panggung || 'Member'}
                        className="w-full h-full object-cover object-top"
                        onError={fallbackImage}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right: display typography + prices + CTA */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-black/50 uppercase block mb-3">
              OFFICIAL CHEKI &amp; MERCH
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.03em] uppercase leading-[0.92]">
              CHEKI &amp; MERCH<span className="text-[#9333EA]">.</span>
            </h2>
            <p className="text-sm text-black/60 mt-4 max-w-md leading-relaxed">
              Cheki member dan apparel resmi NOIZE. Pesan langsung dari portal resmi, ambil di booth event.
            </p>

            <div className="grid grid-cols-2 border border-black/15 mt-8">
              <div className="p-4 border-r border-black/15">
                <span className="text-[10px] font-mono font-bold text-black/50 uppercase tracking-wider block mb-1">
                  CHEKI GROUP
                </span>
                <span className="font-mono text-xl sm:text-2xl md:text-3xl font-bold text-[#09090B] tracking-tight tabular-nums">
                  {formattedHargaGrup}
                </span>
              </div>
              <div className="p-4">
                <span className="text-[10px] font-mono font-bold text-black/50 uppercase tracking-wider block mb-1">
                  CHEKI MEMBER
                </span>
                <span className="font-mono text-xl sm:text-2xl md:text-3xl font-bold text-[#09090B] tracking-tight tabular-nums">
                  {formattedHargaMember}
                </span>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={() => navigate('/shop')}
                className="group pub-wipe-btn inline-flex items-center gap-3 px-6 py-3.5 rounded-none bg-[#09090B] text-white font-mono text-[11px] font-bold uppercase tracking-[0.16em]"
              >
                <span>ORDER CHEKI &amp; MERCH</span>
                <FaArrowRight size={10} className="pub-arrow-kinetic" />
              </button>
            </div>
          </div>
        </div>

        {/* Attached hairline split strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-black/15 mt-12 pt-6">
          <Link
            to="/shop"
            className="group flex items-center justify-between gap-4 py-4 md:pr-8 md:border-r border-black/15"
          >
            <div>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">
                01 // MEMBER &amp; GROUP CHEKI
              </span>
              <span className="mt-1 flex items-center gap-2 font-display text-lg sm:text-xl font-bold uppercase tracking-[-0.01em] text-[#09090B] group-hover:text-[#9333EA] transition-colors">
                ORDER CHEKI <FaArrowRight size={11} className="pub-arrow-kinetic" />
              </span>
            </div>
          </Link>

          <Link
            to="/shop?tab=merch"
            className="group flex items-center justify-between gap-4 py-4 md:pl-8 border-t md:border-t-0 border-black/15"
          >
            <div>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">
                02 // OFFICIAL CHEKI &amp; MERCH
              </span>
              <span className="mt-1 flex items-center gap-2 font-display text-lg sm:text-xl font-bold uppercase tracking-[-0.01em] text-[#09090B] group-hover:text-[#9333EA] transition-colors">
                {loadingProducts ? 'LOADING MERCH' : `${merchCount} ITEMS / EXPLORE MERCH`}
                <FaArrowRight size={11} className="pub-arrow-kinetic" />
              </span>
            </div>
          </Link>
        </div>

      </div>
    </section>
  )
}

export default ShopPreviewSection
