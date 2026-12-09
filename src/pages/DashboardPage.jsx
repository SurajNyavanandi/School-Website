import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'motion/react'
import confetti from 'canvas-confetti'
import { useInView } from 'react-intersection-observer'
import { Maximize2, Play, X } from 'lucide-react'
import { PrivacyShield } from '../components/PrivacyShield'
import { FOOTER_MEDIA, STORY_FOOTER, STORY_HEADER, TIMELINE_YEARS } from '../data/timelineData'
import { fetchDashboardData } from '../services/authService'

const LOCAL_STORAGE_KEY = 'school_dashboard_layout_v6'
const EASE = [0.2, 0.7, 0.2, 1]
const LOOP_START = 2015
const LOOP_END = 2026
const CONFETTI_COLORS = ['#007AFF', '#5AC8FA', '#0051D5', '#ffffff']

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Poppins:wght@300;400;500;600;700&display=swap');

.font-display { font-family: 'Playfair Display', Georgia, serif; }
.font-body { font-family: 'Poppins', system-ui, sans-serif; }
.font-script { font-family: 'Dancing Script', cursive; }

html, body { -webkit-text-size-adjust: 100%; }
.header-safe { padding-top: env(safe-area-inset-top); }
.page-safe-bottom { padding-bottom: max(2.5rem, env(safe-area-inset-bottom)); }
.tap-target { min-height: 44px; min-width: 44px; }
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes pulseDot {
  0% { box-shadow: 0 0 0 0 rgba(0, 122, 255, 0.45); }
  70% { box-shadow: 0 0 0 7px rgba(0, 122, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(0, 122, 255, 0); }
}

.hero-card {
  background: linear-gradient(120deg, #007AFF, #5AC8FA, #0051D5, #007AFF);
  background-size: 300% 300%;
  animation: gradientShift 12s ease infinite;
}
.greeting-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.35);
}
.year-band {
  background: radial-gradient(120% 90% at 50% 0%, rgba(0, 122, 255, 0.16), rgba(90, 200, 250, 0.05) 60%, transparent);
}
.year-grad {
  background-image: linear-gradient(120deg, #007AFF, #5AC8FA, #0051D5, #007AFF);
  background-size: 250% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  filter: drop-shadow(0 6px 14px rgba(0, 122, 255, 0.35));
  animation: shimmer 6s linear infinite;
}
.year-shine { position: relative; overflow: hidden; }
.year-shine::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.55) 50%, transparent 65%);
  background-size: 250% 100%;
  animation: shimmer 4.5s linear infinite;
  pointer-events: none;
}
.year-bar {
  position: sticky;
  top: calc(env(safe-area-inset-top) + 57px);
  z-index: 15;
  margin: 0 -1rem;
  padding: 8px 1rem;
  background: rgba(245, 245, 247, 0.92);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.para-dot { animation: pulseDot 2.8s ease-out infinite; }
.media-number { box-shadow: 0 2px 8px -2px rgba(0, 122, 255, 0.6); }
.hero-counter { color: rgba(255, 255, 255, 0.28); }

@media (hover: hover) {
  .signout-btn:hover { color: #fff; background: #007AFF; border-color: #007AFF; }
}
@media (prefers-reduced-motion: reduce) {
  .hero-card, .year-shine::after, .year-grad, .para-dot { animation: none !important; }
}
`

const ReduceCtx = createContext(false)

const letterVariants = {
  hidden: { y: '110%', opacity: 0 },
  show: { y: '0%', opacity: 1, transition: { duration: 0.6, ease: EASE } },
}
const yearWordVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}
const subVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.6, ease: EASE } },
}
const sweepVariants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, delay: 0.9, ease: EASE } },
}

function fadeUp(reduce, delay = 0) {
  if (reduce) return {}
  return {
    initial: { opacity: 1, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, delay, ease: EASE },
  }
}

function LoopYear({ className = '' }) {
  const reduce = useContext(ReduceCtx)
  const [year, setYear] = useState(LOOP_START)

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => {
      setYear((y) => (y >= LOOP_END ? LOOP_START : y + 1))
    }, 900)
    return () => clearInterval(id)
  }, [reduce])

  if (reduce) {
    return <span className={className}>{LOOP_END}</span>
  }

  return (
    <span className={`relative inline-flex overflow-hidden tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={year}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="inline-block"
        >
          {year}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Particles({ count = 12 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: (i * 97) % 100,
        size: 3 + (i % 4) * 2,
        duration: 7 + (i % 5),
        delay: (i % 6) * 0.9,
      })),
    [count]
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((p) => (
        <motion.span
          key={p.id}
          className="absolute bottom-0 rounded-full bg-white/80"
          style={{ left: `${p.left}%`, width: p.size, height: p.size }}
          animate={{ y: [0, -170, -340], opacity: [0, 0.9, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  )
}

function HeroCard({ intro = STORY_HEADER.intro }) {
  const reduce = useContext(ReduceCtx)
  return (
    <motion.section
      {...(reduce
        ? {}
        : {
            initial: { opacity: 0, y: 24 },
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.3 },
            transition: { duration: 0.8, ease: EASE },
          })}
      className="hero-card relative overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-[#007AFF]/30"
    >
      <Particles count={10} />
      <span className="hero-counter pointer-events-none absolute -right-2 -top-4 font-display text-[88px] font-extrabold leading-none">
        <LoopYear />
      </span>

      <div className="relative flex items-center gap-2">
        <span className="greeting-badge font-script rounded-full px-4 py-1 text-lg font-bold text-white">
          {STORY_HEADER.greeting}
        </span>
      </div>
      <p className="font-body relative mt-3 text-[15px] leading-[1.8] text-white/95">
        {intro}
      </p>
    </motion.section>
  )
}

function slotKey(sectionId, entryIndex) {
  return `${sectionId}::${entryIndex === null || entryIndex === undefined ? 'section' : entryIndex}`
}

function normalizeEntries(entries = []) {
  return entries.map((item) =>
    typeof item === 'string'
      ? { text: item, media: [], highlight: '' }
      : {
          text: String(item?.text || ''),
          media: Array.isArray(item?.media) ? item.media : [],
          highlight: item?.highlight || '',
        }
  )
}

function normalizeTimeline(years = TIMELINE_YEARS) {
  return (Array.isArray(years) ? years : TIMELINE_YEARS).map((y) => ({
    ...y,
    entries: normalizeEntries(y.entries),
    media: Array.isArray(y.media) ? y.media : [],
    months: Array.isArray(y.months)
      ? y.months.map((m) => ({
          ...m,
          entries: normalizeEntries(m.entries),
          media: Array.isArray(m.media) ? m.media : [],
        }))
      : undefined,
  }))
}

function MediaSlot({ sectionId, entryIndex = null, items = [], numberMap, onSelectImage }) {
  const reduce = useContext(ReduceCtx)
  if (items.length === 0) return null

  return (
    <div className="mt-3 grid grid-cols-2 gap-2.5">
      {items.map((item, idx) => {
        const itemNumber = numberMap.get(`${slotKey(sectionId, entryIndex)}::${idx}`)
        const isVideo = item.type === 'video'

        return (
          <motion.div
            key={`${item.url}-${idx}`}
            {...(reduce
              ? {}
              : {
                  initial: { opacity: 0, scale: 0.9 },
                  whileInView: { opacity: 1, scale: 1 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.5, delay: Math.min(idx * 0.07, 0.28), ease: EASE },
                })}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_10px_24px_-16px_rgba(15,23,42,0.4)]"
          >
            <button
              type="button"
              onClick={() => onSelectImage({ ...item, number: itemNumber })}
              className="group relative block w-full overflow-hidden bg-[#F5F5F7]"
              aria-label={isVideo ? `Play video #${itemNumber} ${item.label}` : `Open image #${itemNumber} ${item.label}`}
            >
              {isVideo ? (
                <>
                  <video
                    src={item.url}
                    muted
                    playsInline
                    preload="none"
                    className="aspect-square w-full bg-black object-cover opacity-90"
                  />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#007AFF]/90 text-white shadow-lg ring-4 ring-white/25">
                      <Play className="ml-0.5 h-5 w-5 fill-white" />
                    </span>
                  </span>
                </>
              ) : (
                <motion.img
                  layoutId={`media-${item.url}`}
                  src={item.previewUrl || item.url}
                  alt={`#${itemNumber} ${item.label}`}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover"
                  whileHover={reduce ? undefined : { scale: 1.05 }}
                  transition={{ duration: 0.5, ease: EASE }}
                />
              )}
              <span className="pointer-events-none absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition group-hover:bg-[#007AFF]">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </button>
            <div className="flex items-center gap-1.5 border-t border-slate-200/60 bg-white px-2.5 py-2">
              <span className="media-number shrink-0 rounded-full bg-[#007AFF] px-2 py-0.5 text-[10px] font-bold text-white">
                #{itemNumber}
              </span>
              <p className="font-body min-w-0 truncate text-[11px] font-medium text-slate-700" title={item.label}>
                {item.label}
              </p>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

function EntriesWithMedia({ sectionId, entries = [], numberMap, paragraphMap, onSelectImage }) {
  const reduce = useContext(ReduceCtx)
  if (!entries || entries.length === 0) return null

  return (
    <ul className="mt-4 space-y-5">
      {entries.map((entry, idx) => {
        const isGreen = entry.highlight === 'green'
        return (
          <motion.li key={`${sectionId}-entry-${idx}`} {...fadeUp(reduce, Math.min(idx * 0.08, 0.32))}>
            <div
              className={`flex items-start gap-2.5 ${
                isGreen ? 'rounded-2xl border border-emerald-200 bg-emerald-50/90 p-3' : ''
              }`}
            >
              <span
                className={`para-dot mt-1 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isGreen ? 'bg-emerald-600/15 text-emerald-700' : 'bg-[#007AFF]/10 text-[#007AFF]'
                }`}
              >
                #P{paragraphMap.get(`${sectionId}::${idx}`)}
              </span>
              <p
                className={`font-body flex-1 whitespace-pre-line text-[15px] leading-[1.8] ${
                  isGreen ? 'font-medium text-emerald-950' : 'text-slate-700'
                }`}
              >
                {entry.text}
              </p>
            </div>
            <MediaSlot
              sectionId={sectionId}
              entryIndex={idx}
              items={entry.media || []}
              numberMap={numberMap}
              onSelectImage={onSelectImage}
            />
          </motion.li>
        )
      })}
    </ul>
  )
}

function YearHeading({ year, subtitle, show, reduce }) {
  return (
    <div className="flex flex-col items-center text-center">
      <motion.div
        className="year-shine relative px-2 py-1"
        variants={yearWordVariants}
        initial={reduce ? false : 'hidden'}
        animate={show ? 'show' : 'hidden'}
      >
        <span className="year-grad font-display flex justify-center text-[60px] font-extrabold leading-none tracking-tight">
          {year.split('').map((ch, i) => (
            <motion.span key={`${ch}-${i}`} variants={letterVariants} className="inline-block">
              {ch}
            </motion.span>
          ))}
        </span>
      </motion.div>

      {subtitle && (
        <motion.div
          variants={subVariants}
          initial={reduce ? false : 'hidden'}
          animate={show ? 'show' : 'hidden'}
          className="relative mt-2"
        >
          <span className="font-display text-sm font-semibold italic text-[#0051D5]">{subtitle}</span>
          <motion.span
            aria-hidden="true"
            variants={sweepVariants}
            className="absolute -bottom-1 left-0 right-0 h-1 origin-left rounded-full bg-linear-to-r from-[#5AC8FA] to-[#007AFF] opacity-50"
          />
        </motion.div>
      )}
    </div>
  )
}

function YearSection({ block, isLast, numberMap, paragraphMap, onSelectImage }) {
  const reduce = useContext(ReduceCtx)
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.01 })
  const wrapRef = useRef(null)
  const firedRef = useRef(false)
  const show = reduce || inView

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start 0.85', 'end 0.45'],
  })

  useEffect(() => {
    if (!inView || reduce || firedRef.current) return
    firedRef.current = true
    confetti({
      particleCount: isLast ? 120 : 24,
      spread: isLast ? 90 : 55,
      startVelocity: isLast ? 34 : 20,
      origin: { y: 0.7 },
      colors: CONFETTI_COLORS,
    })
  }, [inView, reduce, isLast])

  const hasMonths = block.months && block.months.length > 0

  return (
    <div ref={wrapRef}>
      <motion.article
        ref={ref}
        id={`year-${block.year}`}
        data-year-section={block.year}
        initial={reduce ? false : { opacity: 1, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="relative scroll-mt-32 rounded-3xl p-[1.5px] shadow-[0_20px_44px_-24px_rgba(0,122,255,0.45)]"
      >
        <div className="absolute inset-0 overflow-hidden rounded-3xl">
          <motion.div
            className="absolute left-1/2 top-1/2 h-[240%] w-[240%] -translate-x-1/2 -translate-y-1/2 opacity-90"
            style={{ background: 'conic-gradient(from 0deg, #007AFF, #5AC8FA, #0051D5, #007AFF)' }}
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        <div className="relative overflow-hidden rounded-[22px] bg-white p-4 sm:p-5">
          <div className="year-band -mx-4 -mt-4 mb-4 border-b border-[#007AFF]/15 px-4 pb-4 pt-5 sm:-mx-5 sm:-mt-5 sm:px-5">
            <YearHeading year={block.year} subtitle={block.subtitle} show={show} reduce={reduce} />
            <motion.div
              aria-hidden="true"
              className="mt-4 h-0.75 origin-left rounded-full bg-linear-to-r from-[#5AC8FA] via-[#007AFF] to-[#0051D5]"
              style={{ scaleX: reduce ? 1 : scrollYProgress }}
            />
          </div>

          <EntriesWithMedia
            sectionId={block.year}
            entries={block.entries}
            numberMap={numberMap}
            paragraphMap={paragraphMap}
            onSelectImage={onSelectImage}
          />

          <MediaSlot
            sectionId={block.year}
            entryIndex={null}
            items={block.media}
            numberMap={numberMap}
            onSelectImage={onSelectImage}
          />

          {hasMonths && (
            <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
              {block.months.map((month, mIdx) => {
                const monthId = `${block.year}:${month.name}`
                const hasContent = month.entries.length > 0 || (month.media && month.media.length > 0)

                return (
                  <motion.div
                    key={month.name}
                    {...fadeUp(reduce, Math.min(mIdx * 0.06, 0.24))}
                    className={`rounded-2xl p-3.5 ${
                      month.highlight
                        ? 'border border-[#007AFF]/25 bg-linear-to-r from-[#007AFF]/10 via-[#5AC8FA]/5 to-white'
                        : hasContent
                          ? 'border border-slate-100 bg-[#F5F5F7]/70'
                          : 'border border-dashed border-slate-200/70 bg-white px-3.5 py-2.5'
                    }`}
                  >
                    {month.highlight ? (
                      <div className="mb-2">
                        <span className="year-badge inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold tracking-wide text-white shadow-xs">
                          {month.name}
                        </span>
                      </div>
                    ) : (
                      <h3
                        className={`font-display mb-1 italic text-[#0051D5] ${
                          month.largeTitle ? 'text-lg font-bold sm:text-xl' : 'text-[0.95rem]'
                        }`}
                      >
                        <span className="relative inline-block">{month.name}</span>
                      </h3>
                    )}

                    {month.mediaFirst ? (
                      <>
                        <MediaSlot
                          sectionId={monthId}
                          entryIndex={null}
                          items={month.media}
                          numberMap={numberMap}
                          onSelectImage={onSelectImage}
                        />
                        <EntriesWithMedia
                          sectionId={monthId}
                          entries={month.entries}
                          numberMap={numberMap}
                          paragraphMap={paragraphMap}
                          onSelectImage={onSelectImage}
                        />
                      </>
                    ) : (
                      <>
                        <EntriesWithMedia
                          sectionId={monthId}
                          entries={month.entries}
                          numberMap={numberMap}
                          paragraphMap={paragraphMap}
                          onSelectImage={onSelectImage}
                        />
                        <MediaSlot
                          sectionId={monthId}
                          entryIndex={null}
                          items={month.media}
                          numberMap={numberMap}
                          onSelectImage={onSelectImage}
                        />
                      </>
                    )}
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </motion.article>
    </div>
  )
}

export function DashboardPage({ user, onSignOut, onNavigate }) {
  const reduce = useReducedMotion()
  const [timelineYears] = useState(() => normalizeTimeline(TIMELINE_YEARS))
  const [lightboxItem, setLightboxItem] = useState(null)
  const [signingOut, setSigningOut] = useState(false)
  const [activeYear, setActiveYear] = useState(() => timelineYears[0]?.year)
  const barRef = useRef(null)
  const lightboxPushedRef = useRef(false)
  const { scrollYProgress } = useScroll()

  const openLightbox = useCallback((item) => {
    if (!lightboxPushedRef.current) {
      window.__lightboxActive = true
      window.history.pushState({ lightbox: true }, '', window.location.pathname)
      lightboxPushedRef.current = true
    }
    setLightboxItem(item)
  }, [])

  const closeLightbox = useCallback(() => {
    setLightboxItem(null)
    if (lightboxPushedRef.current) {
      lightboxPushedRef.current = false
      window.__lightboxActive = true
      window.history.back()
      setTimeout(() => {
        window.__lightboxActive = false
      }, 0)
    } else {
      window.__lightboxActive = false
    }
  }, [])

  useEffect(() => {
    const handleLightboxPop = () => {
      if (lightboxPushedRef.current) {
        lightboxPushedRef.current = false
        setLightboxItem(null)
        setTimeout(() => {
          window.__lightboxActive = false
        }, 0)
      }
    }
    window.addEventListener('popstate', handleLightboxPop)
    return () => {
      window.removeEventListener('popstate', handleLightboxPop)
      window.__lightboxActive = false
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.removeItem('school_dashboard_layout_v5')
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(timelineYears))
    } catch {
      // ignore storage errors
    }
  }, [timelineYears])

  useEffect(() => {
    let active = true

    fetchDashboardData().catch(async (err) => {
      if (!active) return
      if (err.status === 401 || err.status === 403) {
        await onSignOut()
        onNavigate('/', { replace: true })
      }
    })

    return () => {
      active = false
    }
  }, [onSignOut, onNavigate])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveYear(entry.target.dataset.yearSection)
        })
      },
      { rootMargin: '-35% 0px -55% 0px' }
    )
    document.querySelectorAll('[data-year-section]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [timelineYears])

  useEffect(() => {
    const bar = barRef.current
    const el = bar?.querySelector(`[data-year="${activeYear}"]`)
    if (!bar || !el) return
    bar.scrollTo({ left: el.offsetLeft - bar.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [activeYear])

  const { numberMap, paragraphMap } = useMemo(() => {
    const map = new Map()
    const pMap = new Map()
    let counter = 0
    let pCounter = 0

    const registerItems = (sectionId, entryIndex, items = []) => {
      items.forEach((_, idx) => {
        counter += 1
        map.set(`${slotKey(sectionId, entryIndex)}::${idx}`, counter)
      })
    }

    const registerEntries = (sectionId, entries = []) => {
      entries.forEach((entry, idx) => {
        pCounter += 1
        pMap.set(`${sectionId}::${idx}`, pCounter)
        registerItems(sectionId, idx, entry.media)
      })
    }

    for (const yearBlock of timelineYears) {
      registerEntries(yearBlock.year, yearBlock.entries)
      registerItems(yearBlock.year, null, yearBlock.media)

      for (const monthBlock of yearBlock.months || []) {
        const mId = `${yearBlock.year}:${monthBlock.name}`
        if (monthBlock.mediaFirst) {
          registerItems(mId, null, monthBlock.media)
          registerEntries(mId, monthBlock.entries)
        } else {
          registerEntries(mId, monthBlock.entries)
          registerItems(mId, null, monthBlock.media)
        }
      }
    }

    registerItems('footer', null, FOOTER_MEDIA)

    return { numberMap: map, paragraphMap: pMap }
  }, [timelineYears])

  useEffect(() => {
    if (!lightboxItem) return
    const handleEsc = (e) => {
      if (e.key === 'Escape') closeLightbox()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [lightboxItem, closeLightbox])

  const handleSignOut = async () => {
    setSigningOut(true)
    await onSignOut()
    onNavigate('/', { replace: true })
  }

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <ReduceCtx.Provider value={Boolean(reduce)}>
      <PrivacyShield userEmail={user.email}>
        <style>{STYLES}</style>
        <div className="font-body min-h-dvh overflow-x-hidden bg-[#F5F5F7] text-slate-900 page-safe-bottom">
          {!reduce && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none fixed left-0 right-0 top-0 z-30 h-0.75 origin-left bg-linear-to-r from-[#5AC8FA] via-[#007AFF] to-[#0051D5]"
              style={{ scaleX: scrollYProgress }}
            />
          )}

          <header className="header-safe sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-md items-center justify-end px-4 py-3">
              <motion.button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                whileTap={{ scale: 0.95 }}
                className="signout-btn tap-target shrink-0 rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#007AFF] disabled:opacity-50"
              >
                {signingOut ? '...' : 'Sign Out'}
              </motion.button>
            </div>
          </header>

          <main className="relative mx-auto max-w-md space-y-5 px-4 pt-5">
            <HeroCard />

            <div ref={barRef} className="year-bar no-scrollbar flex gap-2 overflow-x-auto">
              {timelineYears.map((y) => {
                const active = activeYear === y.year
                return (
                  <button
                    key={y.year}
                    type="button"
                    data-year={y.year}
                    onClick={() => scrollToSection(`year-${y.year}`)}
                    className={`font-display tap-target relative shrink-0 overflow-hidden rounded-full border px-4 text-sm font-bold transition-colors duration-300 ${
                      active
                        ? 'border-transparent text-white'
                        : 'border-slate-200/80 bg-white text-slate-700'
                    }`}
                  >
                    {active && (
                      <>
                        <motion.span
                          layoutId="year-pill-bg"
                          className="absolute inset-0 bg-linear-to-r from-[#007AFF] to-[#5AC8FA] shadow-md shadow-[#007AFF]/40"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        />
                        {!reduce && (
                          <motion.span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full ring-2 ring-[#007AFF]/50"
                            animate={{ opacity: [0.6, 0, 0.6], scale: [1, 1.12, 1] }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        )}
                      </>
                    )}
                    <span className="relative z-10">{y.year}</span>
                  </button>
                )
              })}
            </div>

            <div className="space-y-5">
              {timelineYears.map((block, index) => (
                <YearSection
                  key={block.year}
                  block={block}
                  isLast={index === timelineYears.length - 1}
                  numberMap={numberMap}
                  paragraphMap={paragraphMap}
                  onSelectImage={openLightbox}
                />
              ))}
            </div>

            <HeroCard intro={STORY_FOOTER.intro} />

            <MediaSlot
              sectionId="footer"
              entryIndex={null}
              items={FOOTER_MEDIA}
              numberMap={numberMap}
              onSelectImage={openLightbox}
            />
          </main>

          <AnimatePresence>
            {lightboxItem && (
              <motion.div
                key="lightbox"
                role="dialog"
                aria-modal="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 backdrop-blur-sm"
                onClick={closeLightbox}
              >
                <div
                  className="flex max-h-full max-w-full flex-col items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative inline-block max-w-full">
                    <motion.button
                      type="button"
                      onClick={closeLightbox}
                      aria-label="Close media"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      whileTap={{ scale: 0.9 }}
                      className="absolute top-2.5 right-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#007AFF] text-white shadow-lg transition hover:bg-[#0066D6]"
                    >
                      <X className="h-4.5 w-4.5" strokeWidth={2.4} />
                    </motion.button>

                    {lightboxItem.type === 'video' ? (
                      <video
                        src={lightboxItem.url}
                        controls
                        autoPlay
                        playsInline
                        className="block max-h-[85dvh] max-w-full rounded-2xl bg-black shadow-2xl"
                      />
                    ) : (
                      <motion.img
                        layoutId={`media-${lightboxItem.url}`}
                        src={lightboxItem.previewUrl || lightboxItem.url}
                        alt={lightboxItem.label}
                        className="block max-h-[85dvh] max-w-full rounded-2xl object-contain shadow-2xl"
                        transition={{ duration: 0.5, ease: EASE }}
                      />
                    )}
                  </div>
                  <div className="mt-3 flex max-w-full items-center gap-2 px-3">
                    {lightboxItem.number && (
                      <span className="media-number shrink-0 rounded-full bg-[#007AFF] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        #{lightboxItem.number}
                      </span>
                    )}
                    <p className="font-body truncate text-xs font-medium text-white/90">
                      {lightboxItem.label}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PrivacyShield>
    </ReduceCtx.Provider>
  )
}