import { useCallback, useEffect, useMemo, useState } from 'react'
import { PrivacyShield } from '../components/PrivacyShield'
import {
  CLOSING_THOUGHTS,
  EXTRA_IMAGES,
  POINTS_TO_ELABORATE,
  REUSABLE_IMAGE_PROMPT,
  STORY_HEADER,
  TIMELINE_YEARS,
} from '../data/timelineData'
import { MEDIA_FOLDERS, PREVIOUS_EXTRA_FOLDER_ITEMS } from '../data/mediaFolders'
import { fetchDashboardData, unlockDashboardContent } from '../services/authService'

const LOCAL_STORAGE_KEY = 'school_dashboard_layout_v4'
const MOVED_EXTRA_URLS = new Set(PREVIOUS_EXTRA_FOLDER_ITEMS.map((item) => item.url))

function filterMovedMedia(items = []) {
  return Array.isArray(items) ? items.filter((item) => !MOVED_EXTRA_URLS.has(item?.url)) : []
}

function getFolderCounts(items = []) {
  let images = 0
  let videos = 0
  for (const item of items) {
    if (item.type === 'video') videos += 1
    else images += 1
  }
  return { images, videos, total: images + videos }
}

function formatFolderHeaderCount(name, counts) {
  const imageUnit = counts.images === 1 ? 'image' : 'images'
  if (counts.videos === 0) {
    return `${name}: ${counts.images} ${imageUnit}`
  }
  const videoUnit = counts.videos === 1 ? 'video' : 'videos'
  const itemUnit = counts.total === 1 ? 'item' : 'items'
  return `${name}: ${counts.images} ${imageUnit}, ${counts.videos} ${videoUnit} (${counts.total} ${itemUnit}).`
}

function formatOverallFolderTotal(folders = []) {
  let images = 0
  let videos = 0
  for (const folder of folders) {
    const counts = getFolderCounts(folder.items)
    images += counts.images
    videos += counts.videos
  }
  const total = images + videos
  const imageUnit = images === 1 ? 'image' : 'images'
  const videoUnit = videos === 1 ? 'video' : 'videos'
  const itemUnit = total === 1 ? 'item' : 'items'
  return `Total: ${images} ${imageUnit}, ${videos} ${videoUnit} (${total} ${itemUnit}).`
}

function normalizeEntries(entries = []) {
  return entries.map((item) =>
    typeof item === 'string'
      ? { text: item, media: [] }
      : { text: String(item?.text || ''), media: filterMovedMedia(item?.media) }
  )
}

function normalizeLayout(raw) {
  const years = Array.isArray(raw?.timelineYears) ? raw.timelineYears : TIMELINE_YEARS
  const closing =
    raw?.closingThoughts && typeof raw.closingThoughts === 'object'
      ? raw.closingThoughts
      : CLOSING_THOUGHTS
  const extra = Array.isArray(raw?.extraImages) ? raw.extraImages : EXTRA_IMAGES

  return {
    timelineYears: years.map((y) => ({
      ...y,
      entries: normalizeEntries(y.entries),
      media: filterMovedMedia(y.media),
      months: Array.isArray(y.months)
        ? y.months.map((m) => ({
            ...m,
            entries: normalizeEntries(m.entries),
            media: filterMovedMedia(m.media),
          }))
        : undefined,
    })),
    closingThoughts: {
      entries: normalizeEntries(closing.entries),
      media: filterMovedMedia(closing.media),
    },
    extraImages: filterMovedMedia(extra),
  }
}

function getInitialLayout() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (raw) {
      return normalizeLayout(JSON.parse(raw))
    }
  } catch {
    // ignore storage parse error
  }
  return normalizeLayout({
    timelineYears: TIMELINE_YEARS,
    closingThoughts: CLOSING_THOUGHTS,
    extraImages: EXTRA_IMAGES,
  })
}

function slotKey(sectionId, entryIndex) {
  return `${sectionId}::${entryIndex === null || entryIndex === undefined ? 'section' : entryIndex}`
}

function MediaSlot({
  sectionId,
  entryIndex = null,
  items = [],
  numberMap,
  onSelectImage,
}) {
  if (items.length === 0) return null

  return (
    <div className="mt-3 space-y-3">
      {items.map((item, idx) => {
        const key = `${slotKey(sectionId, entryIndex)}::${idx}`
        const itemNumber = numberMap.get(key)

        return (
          <div
            key={`${item.url.slice(0, 48)}-${idx}`}
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
          >
            {/* Media Header with Count Badge */}
            <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
              <span className="shrink-0 rounded-full bg-[#007AFF] px-2.5 py-0.5 text-[11px] font-bold text-white">
                #{itemNumber}
              </span>
              <p className="truncate text-xs font-medium text-slate-700">{item.label}</p>
            </div>

            {item.type === 'video' ? (
              <div className="bg-black p-1">
                <video
                  src={item.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full rounded-xl bg-black"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onSelectImage({ ...item, number: itemNumber })}
                className="block w-full bg-[#F5F5F7]"
              >
                <img
                  src={item.previewUrl || item.url}
                  alt={`#${itemNumber} ${item.label}`}
                  loading="lazy"
                  className="h-auto w-full object-contain"
                />
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

function EntriesWithMedia({
  sectionId,
  entries = [],
  numberMap,
  paragraphMap,
  onSelectImage,
}) {
  if (!entries || entries.length === 0) return null

  return (
    <ul className="mt-4 space-y-4">
      {entries.map((entry, idx) => {
        const pNumber = paragraphMap.get(`${sectionId}::${idx}`)
        return (
          <li key={`${sectionId}-entry-${idx}`}>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 shrink-0 rounded-full bg-[#007AFF]/10 px-2 py-0.5 text-[10px] font-bold text-[#007AFF]">
                #P{pNumber}
              </span>
              <p className="flex-1 text-[14px] leading-relaxed text-slate-700">{entry.text}</p>
            </div>

            <MediaSlot
              sectionId={sectionId}
              entryIndex={idx}
              items={entry.media || []}
              numberMap={numberMap}
              onSelectImage={onSelectImage}
            />
          </li>
        )
      })}
    </ul>
  )
}

export function DashboardPage({ user, onSignOut, onNavigate }) {
  const [layout, setLayout] = useState(getInitialLayout)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [lightboxItem, setLightboxItem] = useState(null)
  const [error, setError] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [, setFooterTapCount] = useState(0)
  const [showUnlockModal, setShowUnlockModal] = useState(false)
  const [unlockInput, setUnlockInput] = useState('')
  const [unlockError, setUnlockError] = useState('')
  const [unlocking, setUnlocking] = useState(false)
  const [expandedFolders, setExpandedFolders] = useState(() =>
    Object.fromEntries(MEDIA_FOLDERS.map((f) => [f.id, true]))
  )

  const toggleFolder = useCallback((folderId) => {
    setExpandedFolders((prev) => ({ ...prev, [folderId]: !prev[folderId] }))
  }, [])

  const folderTotalLabel = useMemo(() => formatOverallFolderTotal(MEDIA_FOLDERS), [])

  useEffect(() => {
    let active = true

    fetchDashboardData()
      .then((data) => {
        if (!active) return
        if (data?.layout?.timelineYears && data?.layout?.closingThoughts) {
          const next = normalizeLayout(data.layout)
          setLayout(next)
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next))
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(async (err) => {
        if (!active) return
        if (err.status === 401 || err.status === 403) {
          await onSignOut()
          onNavigate('/login', { replace: true })
          return
        }
        setError('Unable to verify dashboard session.')
      })

    return () => {
      active = false
    }
  }, [onSignOut, onNavigate])

  const visibleTimelineYears = useMemo(() => {
    if (unlocked) return layout.timelineYears
    return layout.timelineYears
      .filter((y) => Number(y.year) <= 2025)
      .map((y) => {
        if (y.year !== '2025' || !Array.isArray(y.months)) return y
        return {
          ...y,
          months: y.months.filter((m) => m.name === 'January' || m.name === 'February'),
        }
      })
  }, [layout.timelineYears, unlocked])

  const { numberMap, totalMediaCount, paragraphMap, totalParagraphCount } = useMemo(() => {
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

    for (const yearBlock of visibleTimelineYears) {
      registerEntries(yearBlock.year, yearBlock.entries)
      registerItems(yearBlock.year, null, yearBlock.media)

      for (const monthBlock of yearBlock.months || []) {
        const mId = `${yearBlock.year}:${monthBlock.name}`
        registerEntries(mId, monthBlock.entries)
        registerItems(mId, null, monthBlock.media)
      }
    }

    if (unlocked) {
      registerEntries('closing', layout.closingThoughts.entries)
      registerItems('closing', null, layout.closingThoughts.media)
      registerItems('extraImages', null, layout.extraImages)

      for (const folder of MEDIA_FOLDERS) {
        registerItems(`folder:${folder.id}`, null, folder.items)
      }
    }

    return {
      numberMap: map,
      totalMediaCount: counter,
      paragraphMap: pMap,
      totalParagraphCount: pCounter,
    }
  }, [visibleTimelineYears, layout.closingThoughts, layout.extraImages, unlocked])

  const handleFooterLockTap = () => {
    if (unlocked) return
    setFooterTapCount((prev) => {
      const next = prev + 1
      if (next >= 3) {
        setShowUnlockModal(true)
        setUnlockError('')
        setUnlockInput('')
        return 0
      }
      return next
    })
  }

  const handleUnlockSubmit = async (e) => {
    e.preventDefault()
    if (!unlockInput.trim()) return
    setUnlocking(true)
    setUnlockError('')
    try {
      await unlockDashboardContent(unlockInput)
      setUnlocked(true)
      setShowUnlockModal(false)
      setUnlockInput('')
    } catch (err) {
      setUnlockError(err.message || 'Incorrect password.')
    } finally {
      setUnlocking(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    await onSignOut()
    onNavigate('/login', { replace: true })
  }

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(REUSABLE_IMAGE_PROMPT)
      setCopiedPrompt(true)
      setTimeout(() => setCopiedPrompt(false), 2000)
    } catch {
      // clipboard unavailable
    }
  }

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const initials = (user.email || 'A').slice(0, 2).toUpperCase()

  return (
    <PrivacyShield userEmail={user.email}>
      <div className="min-h-screen bg-[#F5F5F7] pb-12 text-slate-900">
        {/* Sticky Apple-style Frosted White Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#007AFF] text-xs font-bold text-white shadow-xs">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#007AFF]">
                  All · {totalMediaCount} media · {totalParagraphCount} paragraphs
                </p>
                <h1 className="truncate text-xs font-semibold text-slate-900">{user.email}</h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#007AFF] transition active:scale-95 hover:bg-[#007AFF]/5 disabled:opacity-50"
              >
                {signingOut ? '...' : 'Sign Out'}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-md space-y-4 px-4 pt-4">
          {unlocked && (
            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs">
              <p className="text-xs font-semibold text-slate-800">{folderTotalLabel}</p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          {/* Single "All" Section Hero */}
          <section className="rounded-3xl bg-linear-to-br from-[#007AFF] to-[#0051D5] p-5 text-white shadow-md shadow-[#007AFF]/20">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                {STORY_HEADER.greeting}
              </span>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white">
                All
              </span>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-white/95">
              {STORY_HEADER.intro}
            </p>
          </section>

          {/* Horizontal Year & Extra Info Quick-Jump Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {visibleTimelineYears.map((y) => (
              <button
                key={y.year}
                type="button"
                onClick={() => scrollToSection(`year-${y.year}`)}
                className="shrink-0 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#007AFF] hover:text-[#007AFF]"
              >
                {y.year}
              </button>
            ))}
            {unlocked && layout.extraImages.length > 0 && (
              <button
                type="button"
                onClick={() => scrollToSection('extra-images')}
                className="shrink-0 rounded-full border border-[#007AFF]/30 bg-[#007AFF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#007AFF]"
              >
                Extra Images
              </button>
            )}
            {unlocked && (
              <button
                type="button"
                onClick={() => scrollToSection('extra-info')}
                className="shrink-0 rounded-full border border-[#007AFF]/30 bg-[#007AFF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#007AFF]"
              >
                Extra Info
              </button>
            )}
            {unlocked &&
              MEDIA_FOLDERS.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => scrollToSection(`folder-${folder.id}`)}
                  className="shrink-0 rounded-full border border-[#007AFF]/30 bg-[#007AFF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#007AFF]"
                >
                  {folder.name}
                </button>
              ))}
          </div>

          {/* All Timeline Years */}
          <div className="space-y-4">
            {visibleTimelineYears.map((block) => (
              <article
                key={block.year}
                id={`year-${block.year}`}
                className="scroll-mt-20 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="inline-flex items-center rounded-full bg-[#007AFF]/10 px-3 py-1 text-sm font-bold text-[#007AFF]">
                    {block.year}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {block.months ? `${block.months.length} months` : 'Timeline'}
                  </span>
                </div>

                <EntriesWithMedia
                  sectionId={block.year}
                  entries={block.entries}
                  numberMap={numberMap}
                  paragraphMap={paragraphMap}
                  onSelectImage={setLightboxItem}
                />

                <MediaSlot
                  sectionId={block.year}
                  entryIndex={null}
                  items={block.media}
                  numberMap={numberMap}
                  onSelectImage={setLightboxItem}
                />

                {block.months && block.months.length > 0 && (
                  <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                    {block.months.map((month) => {
                      const monthId = `${block.year}:${month.name}`
                      const hasContent =
                        month.entries.length > 0 || (month.media && month.media.length > 0)

                      return (
                        <div
                          key={month.name}
                          className={`rounded-2xl p-3.5 ${
                            hasContent
                              ? 'border border-slate-100 bg-[#F5F5F7]/70'
                              : 'border border-dashed border-slate-200/70 bg-white px-3.5 py-2.5'
                          }`}
                        >
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#007AFF]">
                            {month.name}
                          </h3>

                          <EntriesWithMedia
                            sectionId={monthId}
                            entries={month.entries}
                            numberMap={numberMap}
                            paragraphMap={paragraphMap}
                            onSelectImage={setLightboxItem}
                          />

                          <MediaSlot
                            sectionId={monthId}
                            entryIndex={null}
                            items={month.media}
                            numberMap={numberMap}
                            onSelectImage={setLightboxItem}
                          />
                        </div>
                      )
                    })}
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Extra Info Section at the End */}
          {unlocked && (
            <section id="extra-info" className="scroll-mt-20 space-y-4 pt-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-bold text-slate-900">Extra Info</h2>
              <span className="rounded-full bg-[#007AFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#007AFF]">
                Closing, Notes & Extra Images
              </span>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <span className="inline-block rounded-full bg-[#007AFF]/10 px-3 py-1 text-xs font-bold text-[#007AFF]">
                Closing Thoughts & Reflections
              </span>

              <EntriesWithMedia
                sectionId="closing"
                entries={layout.closingThoughts.entries}
                numberMap={numberMap}
                paragraphMap={paragraphMap}
                onSelectImage={setLightboxItem}
              />

              <MediaSlot
                sectionId="closing"
                entryIndex={null}
                items={layout.closingThoughts.media}
                numberMap={numberMap}
                onSelectImage={setLightboxItem}
              />
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <span className="inline-block rounded-full bg-[#007AFF]/10 px-3 py-1 text-xs font-bold text-[#007AFF]">
                Points to Elaborate Later
              </span>
              <ol className="mt-4 space-y-2.5">
                {POINTS_TO_ELABORATE.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-2xl bg-[#F5F5F7]/80 px-3.5 py-2.5 text-[13.5px] text-slate-700"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#007AFF] text-[10px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-full bg-[#007AFF]/10 px-3 py-1 text-xs font-bold text-[#007AFF]">
                  Reusable Image Prompt
                </span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="rounded-full bg-[#007AFF] px-3 py-1 text-xs font-semibold text-white transition active:scale-95 hover:bg-[#0066D6]"
                >
                  {copiedPrompt ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="mt-3 whitespace-pre-wrap rounded-2xl border border-slate-200/80 bg-[#F5F5F7]/80 p-3.5 font-sans text-xs leading-relaxed text-slate-700">
                {REUSABLE_IMAGE_PROMPT}
              </pre>
            </div>

            {layout.extraImages.length > 0 && (
              <div
                id="extra-images"
                className="scroll-mt-20 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-block rounded-full bg-[#007AFF]/10 px-3 py-1 text-xs font-bold text-[#007AFF]">
                    Extra Images
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {layout.extraImages.length} items
                  </span>
                </div>

                <MediaSlot
                  sectionId="extraImages"
                  entryIndex={null}
                  items={layout.extraImages}
                  numberMap={numberMap}
                  onSelectImage={setLightboxItem}
                />
              </div>
            )}
            </section>
          )}

          {/* Media Folders at the End */}
          {unlocked && (
            <section className="space-y-4 pt-2">
            {MEDIA_FOLDERS.map((folder) => {
              const counts = getFolderCounts(folder.items)
              const headerText = formatFolderHeaderCount(folder.name, counts)
              const isExpanded = Boolean(expandedFolders[folder.id])

              return (
                <article
                  key={folder.id}
                  id={`folder-${folder.id}`}
                  className="scroll-mt-20 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleFolder(folder.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-center justify-between gap-2 text-left"
                  >
                    <span className="inline-block rounded-full bg-[#007AFF]/10 px-3 py-1 text-xs font-bold text-[#007AFF]">
                      {headerText}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-slate-500">
                      {isExpanded ? 'Hide ▾' : 'Show ▸'}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {folder.items.map((item, idx) => {
                        const itemNumber = numberMap.get(
                          `${slotKey(`folder:${folder.id}`, null)}::${idx}`
                        )

                        return (
                          <div
                            key={`${folder.id}-${item.filename}-${idx}`}
                            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F5F5F7]/60"
                          >
                            {item.type === 'video' ? (
                              <video
                                src={item.url}
                                controls
                                playsInline
                                preload="metadata"
                                className="aspect-square w-full bg-black object-contain"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setLightboxItem({
                                    url: item.previewUrl || item.url,
                                    label: item.filename,
                                    type: 'image',
                                    number: itemNumber,
                                  })
                                }
                                className="block w-full bg-[#F5F5F7]"
                              >
                                <img
                                  src={item.previewUrl || item.url}
                                  alt={`#${itemNumber} ${item.filename}`}
                                  loading="lazy"
                                  className="aspect-square w-full object-cover"
                                />
                              </button>
                            )}
                            <div className="flex items-center gap-1.5 border-t border-slate-200/60 bg-white px-2.5 py-1.5">
                              <span className="shrink-0 rounded-full bg-[#007AFF] px-2 py-0.5 text-[10px] font-bold text-white">
                                #{itemNumber}
                              </span>
                              <p
                                className="min-w-0 truncate text-[11px] font-semibold text-slate-700"
                                title={item.filename}
                              >
                                {item.filename}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </article>
              )
            })}
            </section>
          )}
        </main>

        {/* Plain Footer with Invisible 3-Tap Lock */}
        <footer className="mx-auto flex max-w-md items-center justify-center pt-4 pb-6">
          <button
            type="button"
            onClick={handleFooterLockTap}
            aria-label="Footer lock"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 opacity-0 transition-opacity hover:text-slate-600 hover:opacity-100 focus:opacity-100 focus:outline-none"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
              />
            </svg>
          </button>
        </footer>

        {/* Footer Secret Password Modal */}
        {showUnlockModal && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={() => setShowUnlockModal(false)}
          >
            <form
              onSubmit={handleUnlockSubmit}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl bg-white p-5 shadow-xl"
            >
              <input
                type="password"
                autoFocus
                value={unlockInput}
                onChange={(e) => setUnlockInput(e.target.value)}
                aria-label="Secret password"
                className="block w-full rounded-2xl border border-slate-200 bg-[#F5F5F7]/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#007AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20"
              />
              {unlockError && (
                <p className="mt-2 text-xs font-medium text-rose-600">{unlockError}</p>
              )}
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUnlockModal(false)}
                  className="rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={unlocking}
                  className="rounded-full bg-[#007AFF] px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {unlocking ? '...' : 'Unlock'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Mobile Image Lightbox */}
        {lightboxItem && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setLightboxItem(null)}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxItem.previewUrl || lightboxItem.url}
                alt={lightboxItem.label}
                className="max-h-[70vh] w-full bg-slate-950 object-contain"
              />
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  {lightboxItem.number && (
                    <span className="shrink-0 rounded-full bg-[#007AFF] px-2 py-0.5 text-[11px] font-bold text-white">
                      #{lightboxItem.number}
                    </span>
                  )}
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {lightboxItem.label}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={lightboxItem.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-[#007AFF]/10 px-3 py-1 text-xs font-semibold text-[#007AFF]"
                  >
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(null)}
                    className="rounded-full bg-[#007AFF] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PrivacyShield>
  )
}
