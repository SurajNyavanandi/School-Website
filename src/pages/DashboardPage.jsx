import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CLOSING_THOUGHTS,
  EXTRA_IMAGES,
  POINTS_TO_ELABORATE,
  REUSABLE_IMAGE_PROMPT,
  STORY_HEADER,
  TIMELINE_YEARS,
} from '../data/timelineData'
import { fetchDashboardData, saveDashboardLayout } from '../services/authService'
import { readImageFileAsDataUrl, reorderArray } from '../utils/imageDrop'

const LOCAL_STORAGE_KEY = 'school_dashboard_layout_v2'

function normalizeEntries(entries = []) {
  return entries.map((item) =>
    typeof item === 'string'
      ? { text: item, media: [] }
      : { text: String(item?.text || ''), media: Array.isArray(item?.media) ? item.media : [] }
  )
}

function normalizeLayout(raw) {
  const years = Array.isArray(raw?.timelineYears) ? raw.timelineYears : TIMELINE_YEARS
  const closing = raw?.closingThoughts && typeof raw.closingThoughts === 'object'
    ? raw.closingThoughts
    : CLOSING_THOUGHTS
  const extra = Array.isArray(raw?.extraImages) ? raw.extraImages : EXTRA_IMAGES

  return {
    timelineYears: years.map((y) => ({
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
    })),
    closingThoughts: {
      entries: normalizeEntries(closing.entries),
      media: Array.isArray(closing.media) ? closing.media : [],
    },
    extraImages: extra,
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

function getSlotMedia(layout, sectionId, entryIndex) {
  if (sectionId === 'extraImages') {
    return layout.extraImages || []
  }
  if (sectionId === 'closing') {
    if (entryIndex !== null && entryIndex !== undefined) {
      return layout.closingThoughts.entries[entryIndex]?.media || []
    }
    return layout.closingThoughts.media || []
  }
  const [yearKey, monthName] = sectionId.split(':')
  const yearObj = layout.timelineYears.find((y) => y.year === yearKey)
  if (!yearObj) return []
  const target = monthName
    ? (yearObj.months || []).find((m) => m.name === monthName)
    : yearObj
  if (!target) return []
  if (entryIndex !== null && entryIndex !== undefined) {
    return target.entries[entryIndex]?.media || []
  }
  return target.media || []
}

function setSlotMedia(layout, sectionId, entryIndex, updater) {
  if (sectionId === 'extraImages') {
    return {
      ...layout,
      extraImages: updater(layout.extraImages || []),
    }
  }
  if (sectionId === 'closing') {
    if (entryIndex !== null && entryIndex !== undefined) {
      return {
        ...layout,
        closingThoughts: {
          ...layout.closingThoughts,
          entries: layout.closingThoughts.entries.map((e, i) =>
            i === entryIndex ? { ...e, media: updater(e.media || []) } : e
          ),
        },
      }
    }
    return {
      ...layout,
      closingThoughts: {
        ...layout.closingThoughts,
        media: updater(layout.closingThoughts.media || []),
      },
    }
  }

  const [yearKey, monthName] = sectionId.split(':')
  const updateTarget = (target) => {
    if (entryIndex !== null && entryIndex !== undefined) {
      return {
        ...target,
        entries: target.entries.map((e, i) =>
          i === entryIndex ? { ...e, media: updater(e.media || []) } : e
        ),
      }
    }
    return {
      ...target,
      media: updater(target.media || []),
    }
  }

  return {
    ...layout,
    timelineYears: layout.timelineYears.map((y) => {
      if (y.year !== yearKey) return y
      if (!monthName) return updateTarget(y)
      return {
        ...y,
        months: (y.months || []).map((m) => (m.name === monthName ? updateTarget(m) : m)),
      }
    }),
  }
}

function MediaSlot({
  sectionId,
  entryIndex = null,
  items = [],
  numberMap,
  editMode,
  dragPayload,
  selectedMove,
  onSetDragPayload,
  onSelectMove,
  onMoveMedia,
  onDropFiles,
  onRemoveMedia,
  onSelectImage,
  compactDropLabel = 'Drop image here or tap to add',
}) {
  const [isDropActive, setIsDropActive] = useState(false)
  const fileInputRef = useRef(null)

  const handleDrop = async (e, targetMediaIndex = null) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDropActive(false)
    if (!editMode) return

    const files = Array.from(e.dataTransfer?.files || []).filter((f) =>
      f.type.startsWith('image/')
    )
    if (files.length > 0) {
      await onDropFiles(sectionId, entryIndex, files)
      return
    }

    if (dragPayload) {
      onMoveMedia(dragPayload, { sectionId, entryIndex, mediaIndex: targetMediaIndex })
      onSetDragPayload(null)
    }
  }

  const handleFileInput = async (e) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith('image/')
    )
    if (files.length > 0) {
      await onDropFiles(sectionId, entryIndex, files)
    }
    e.target.value = ''
  }

  if (!editMode && items.length === 0) return null

  return (
    <div className="mt-3 space-y-3">
      {items.map((item, idx) => {
        const key = `${slotKey(sectionId, entryIndex)}::${idx}`
        const itemNumber = numberMap.get(key)
        const isBeingMoved =
          selectedMove &&
          selectedMove.sectionId === sectionId &&
          selectedMove.entryIndex === entryIndex &&
          selectedMove.mediaIndex === idx
        const isBeingDragged =
          dragPayload &&
          dragPayload.sectionId === sectionId &&
          dragPayload.entryIndex === entryIndex &&
          dragPayload.mediaIndex === idx

        return (
          <div
            key={`${item.url.slice(0, 48)}-${idx}`}
            draggable={editMode}
            onDragStart={(e) => {
              e.stopPropagation()
              onSetDragPayload({ sectionId, entryIndex, mediaIndex: idx })
            }}
            onDragOver={(e) => {
              if (editMode) {
                e.preventDefault()
                e.stopPropagation()
              }
            }}
            onDrop={(e) => handleDrop(e, idx)}
            onDragEnd={() => onSetDragPayload(null)}
            className={`overflow-hidden rounded-2xl border bg-white transition ${
              isBeingDragged || isBeingMoved
                ? 'border-[#007AFF] ring-2 ring-[#007AFF]/30 opacity-80'
                : 'border-slate-200/80 shadow-xs'
            }`}
          >
            {/* Image Header with Mandatory Count Badge */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 rounded-full bg-[#007AFF] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  #{itemNumber}
                </span>
                <p className="truncate text-xs font-medium text-slate-700">{item.label}</p>
              </div>

              {editMode && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onMoveMedia(
                        { sectionId, entryIndex, mediaIndex: idx },
                        { sectionId, entryIndex, mediaIndex: idx - 1 }
                      )
                    }
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onMoveMedia(
                        { sectionId, entryIndex, mediaIndex: idx },
                        { sectionId, entryIndex, mediaIndex: idx + 1 }
                      )
                    }
                    disabled={idx === items.length - 1}
                    aria-label="Move down"
                    className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 disabled:opacity-30"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectMove(
                        isBeingMoved
                          ? null
                          : { sectionId, entryIndex, mediaIndex: idx, number: itemNumber }
                      )
                    }
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold transition ${
                      isBeingMoved
                        ? 'bg-[#007AFF] text-white'
                        : 'border border-[#007AFF]/30 bg-[#007AFF]/10 text-[#007AFF]'
                    }`}
                  >
                    {isBeingMoved ? 'Cancel' : 'Move'}
                  </button>
                  {item.isUploaded && (
                    <button
                      type="button"
                      onClick={() => onRemoveMedia(sectionId, entryIndex, idx)}
                      aria-label="Remove uploaded image"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600"
                    >
                      ×
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Full-Size One-by-One Media */}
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
                  className="w-full h-auto object-contain"
                />
              </button>
            )}
          </div>
        )
      })}

      {editMode && (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setIsDropActive(true)
          }}
          onDragLeave={() => setIsDropActive(false)}
          onDrop={(e) => handleDrop(e, null)}
          onClick={() => {
            if (selectedMove) {
              onMoveMedia(selectedMove, { sectionId, entryIndex, mediaIndex: null })
              onSelectMove(null)
              return
            }
            fileInputRef.current?.click()
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              if (selectedMove) {
                onMoveMedia(selectedMove, { sectionId, entryIndex, mediaIndex: null })
                onSelectMove(null)
              } else {
                fileInputRef.current?.click()
              }
            }
          }}
          className={`cursor-pointer rounded-2xl border-2 border-dashed px-3 py-2.5 text-center text-xs transition ${
            selectedMove
              ? 'border-[#007AFF] bg-[#007AFF]/10 font-semibold text-[#0051D5]'
              : isDropActive
                ? 'border-[#007AFF] bg-[#007AFF]/10 text-[#0051D5]'
                : 'border-slate-300 bg-[#F5F5F7]/70 text-slate-500 hover:border-[#007AFF]/60 hover:text-[#007AFF]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileInput}
            className="hidden"
          />
          {selectedMove ? `Tap to place Image #${selectedMove.number} here` : compactDropLabel}
        </div>
      )}
    </div>
  )
}

function EntriesWithMedia({
  sectionId,
  entries = [],
  numberMap,
  editMode,
  dragPayload,
  selectedMove,
  onSetDragPayload,
  onSelectMove,
  onMoveMedia,
  onDropFiles,
  onRemoveMedia,
  onSelectImage,
  onReorderEntry,
}) {
  if (!entries || entries.length === 0) return null

  return (
    <ul className="mt-4 space-y-4">
      {entries.map((entry, idx) => (
        <li
          key={`${sectionId}-entry-${idx}`}
          className={
            editMode
              ? 'rounded-2xl border border-slate-200/80 bg-[#F5F5F7]/50 p-3'
              : ''
          }
        >
          <div className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#007AFF]"
            />
            <p className="flex-1 text-[14px] leading-relaxed text-slate-700">{entry.text}</p>
            {editMode && entries.length > 1 && (
              <div className="flex shrink-0 flex-col gap-1">
                <button
                  type="button"
                  onClick={() => onReorderEntry(sectionId, idx, idx - 1)}
                  disabled={idx === 0}
                  aria-label="Move point up"
                  className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => onReorderEntry(sectionId, idx, idx + 1)}
                  disabled={idx === entries.length - 1}
                  aria-label="Move point down"
                  className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            )}
          </div>

          <MediaSlot
            sectionId={sectionId}
            entryIndex={idx}
            items={entry.media || []}
            numberMap={numberMap}
            editMode={editMode}
            dragPayload={dragPayload}
            selectedMove={selectedMove}
            onSetDragPayload={onSetDragPayload}
            onSelectMove={onSelectMove}
            onMoveMedia={onMoveMedia}
            onDropFiles={onDropFiles}
            onRemoveMedia={onRemoveMedia}
            onSelectImage={onSelectImage}
            compactDropLabel="Drop image after this point or tap to add"
          />
        </li>
      ))}
    </ul>
  )
}

export function DashboardPage({ user, onSignOut, onNavigate }) {
  const [layout, setLayout] = useState(getInitialLayout)
  const [editMode, setEditMode] = useState(false)
  const [dragPayload, setDragPayload] = useState(null)
  const [selectedMove, setSelectedMove] = useState(null)
  const [saveState, setSaveState] = useState('')
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [lightboxItem, setLightboxItem] = useState(null)
  const [error, setError] = useState('')
  const [signingOut, setSigningOut] = useState(false)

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

  const { numberMap, totalMediaCount } = useMemo(() => {
    const map = new Map()
    let counter = 0

    const registerItems = (sectionId, entryIndex, items = []) => {
      items.forEach((_, idx) => {
        counter += 1
        map.set(`${slotKey(sectionId, entryIndex)}::${idx}`, counter)
      })
    }

    for (const yearBlock of layout.timelineYears) {
      yearBlock.entries.forEach((entry, idx) =>
        registerItems(yearBlock.year, idx, entry.media)
      )
      registerItems(yearBlock.year, null, yearBlock.media)

      for (const monthBlock of yearBlock.months || []) {
        const mId = `${yearBlock.year}:${monthBlock.name}`
        monthBlock.entries.forEach((entry, idx) => registerItems(mId, idx, entry.media))
        registerItems(mId, null, monthBlock.media)
      }
    }

    layout.closingThoughts.entries.forEach((entry, idx) =>
      registerItems('closing', idx, entry.media)
    )
    registerItems('closing', null, layout.closingThoughts.media)
    registerItems('extraImages', null, layout.extraImages)

    return { numberMap: map, totalMediaCount: counter }
  }, [layout])

  const persistLayout = useCallback(async (nextLayout) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextLayout))
    } catch {
      // ignore storage errors
    }

    setSaveState('Saving...')
    try {
      await saveDashboardLayout(
        nextLayout.timelineYears,
        nextLayout.closingThoughts,
        nextLayout.extraImages
      )
      setSaveState('Saved')
    } catch {
      setSaveState('Saved locally')
    }
  }, [])

  const handleMoveMedia = useCallback(
    (source, target) => {
      if (!source || !target) return
      const sameSlot =
        source.sectionId === target.sectionId && source.entryIndex === target.entryIndex

      setLayout((prev) => {
        let next
        if (sameSlot) {
          const current = getSlotMedia(prev, source.sectionId, source.entryIndex)
          const destIdx =
            target.mediaIndex === null || target.mediaIndex === undefined
              ? current.length - 1
              : target.mediaIndex
          if (source.mediaIndex === destIdx || destIdx < 0 || destIdx >= current.length) {
            return prev
          }
          next = setSlotMedia(prev, source.sectionId, source.entryIndex, (items) =>
            reorderArray(items, source.mediaIndex, destIdx)
          )
        } else {
          const sourceItems = getSlotMedia(prev, source.sectionId, source.entryIndex)
          const movedItem = sourceItems[source.mediaIndex]
          if (!movedItem) return prev

          next = setSlotMedia(prev, source.sectionId, source.entryIndex, (items) =>
            items.filter((_, idx) => idx !== source.mediaIndex)
          )
          next = setSlotMedia(next, target.sectionId, target.entryIndex, (items) => {
            if (target.mediaIndex === null || target.mediaIndex === undefined) {
              return [...items, movedItem]
            }
            const copy = [...items]
            copy.splice(target.mediaIndex, 0, movedItem)
            return copy
          })
        }

        persistLayout(next)
        return next
      })
    },
    [persistLayout]
  )

  const handleReorderEntry = useCallback(
    (sectionId, fromIndex, toIndex) => {
      setLayout((prev) => {
        let next
        if (sectionId === 'closing') {
          next = {
            ...prev,
            closingThoughts: {
              ...prev.closingThoughts,
              entries: reorderArray(prev.closingThoughts.entries, fromIndex, toIndex),
            },
          }
        } else {
          const [yearKey, monthName] = sectionId.split(':')
          next = {
            ...prev,
            timelineYears: prev.timelineYears.map((y) => {
              if (y.year !== yearKey) return y
              if (!monthName) {
                return { ...y, entries: reorderArray(y.entries, fromIndex, toIndex) }
              }
              return {
                ...y,
                months: (y.months || []).map((m) =>
                  m.name === monthName
                    ? { ...m, entries: reorderArray(m.entries, fromIndex, toIndex) }
                    : m
                ),
              }
            }),
          }
        }
        persistLayout(next)
        return next
      })
    },
    [persistLayout]
  )

  const handleDropFiles = useCallback(
    async (sectionId, entryIndex, files) => {
      const added = await Promise.all(
        files.map(async (file) => ({
          type: 'image',
          url: await readImageFileAsDataUrl(file),
          label: file.name.replace(/\.[^.]+$/, ''),
          isUploaded: true,
        }))
      )

      setLayout((prev) => {
        const next = setSlotMedia(prev, sectionId, entryIndex, (items) => [
          ...items,
          ...added,
        ])
        persistLayout(next)
        return next
      })
    },
    [persistLayout]
  )

  const handleRemoveMedia = useCallback(
    (sectionId, entryIndex, mediaIndex) => {
      setLayout((prev) => {
        const next = setSlotMedia(prev, sectionId, entryIndex, (items) =>
          items.filter((_, idx) => idx !== mediaIndex)
        )
        persistLayout(next)
        return next
      })
    },
    [persistLayout]
  )

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(REUSABLE_IMAGE_PROMPT)
      setCopiedPrompt(true)
      setTimeout(() => setCopiedPrompt(false), 2000)
    } catch {
      setCopiedPrompt(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await onSignOut()
      onNavigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const initials = (user.email || 'A').slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-slate-900 pb-12">
      {/* Sticky Apple-style Frosted White Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#007AFF] text-xs font-bold text-white shadow-xs">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#007AFF]">
                All · {totalMediaCount} media
              </p>
              <h1 className="truncate text-xs font-semibold text-slate-900">{user.email}</h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditMode((v) => !v)
                setSelectedMove(null)
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                editMode
                  ? 'bg-[#007AFF] text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:text-[#007AFF]'
              }`}
            >
              {editMode ? 'Done' : 'Rearrange'}
            </button>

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
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {editMode && (
          <div className="sticky top-[61px] z-10 flex items-center justify-between gap-2 rounded-2xl border border-[#007AFF]/25 bg-white/95 px-4 py-2.5 text-xs text-[#0051D5] shadow-sm backdrop-blur-md">
            <span>
              {selectedMove
                ? `Moving Image #${selectedMove.number} — tap any dropzone below`
                : 'Drag images between any section/paragraph, or tap Move.'}
            </span>
            {saveState && <span className="shrink-0 font-semibold">{saveState}</span>}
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

        {/* Horizontal Quick-Jump Pills inside All */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1">
          {layout.timelineYears.map((y) => (
            <button
              key={y.year}
              type="button"
              onClick={() => scrollToSection(`year-${y.year}`)}
              className="shrink-0 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#007AFF] hover:text-[#007AFF]"
            >
              {y.year}
            </button>
          ))}
          <button
            type="button"
            onClick={() => scrollToSection('extra-images')}
            className="shrink-0 rounded-full border border-[#007AFF]/30 bg-[#007AFF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#007AFF]"
          >
            Extra Images
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('extra-info')}
            className="shrink-0 rounded-full border border-[#007AFF]/30 bg-[#007AFF]/10 px-3.5 py-1.5 text-xs font-semibold text-[#007AFF]"
          >
            Extra Info
          </button>
        </div>

        {/* All Timeline Years */}
        <div className="space-y-4">
          {layout.timelineYears.map((block) => (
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
                editMode={editMode}
                dragPayload={dragPayload}
                selectedMove={selectedMove}
                onSetDragPayload={setDragPayload}
                onSelectMove={setSelectedMove}
                onMoveMedia={handleMoveMedia}
                onDropFiles={handleDropFiles}
                onRemoveMedia={handleRemoveMedia}
                onSelectImage={setLightboxItem}
                onReorderEntry={handleReorderEntry}
              />

              <MediaSlot
                sectionId={block.year}
                entryIndex={null}
                items={block.media}
                numberMap={numberMap}
                editMode={editMode}
                dragPayload={dragPayload}
                selectedMove={selectedMove}
                onSetDragPayload={setDragPayload}
                onSelectMove={setSelectedMove}
                onMoveMedia={handleMoveMedia}
                onDropFiles={handleDropFiles}
                onRemoveMedia={handleRemoveMedia}
                onSelectImage={setLightboxItem}
                compactDropLabel={`Drop image in ${block.year} or tap to add`}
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
                          hasContent || editMode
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
                          editMode={editMode}
                          dragPayload={dragPayload}
                          selectedMove={selectedMove}
                          onSetDragPayload={setDragPayload}
                          onSelectMove={setSelectedMove}
                          onMoveMedia={handleMoveMedia}
                          onDropFiles={handleDropFiles}
                          onRemoveMedia={handleRemoveMedia}
                          onSelectImage={setLightboxItem}
                          onReorderEntry={handleReorderEntry}
                        />

                        <MediaSlot
                          sectionId={monthId}
                          entryIndex={null}
                          items={month.media}
                          numberMap={numberMap}
                          editMode={editMode}
                          dragPayload={dragPayload}
                          selectedMove={selectedMove}
                          onSetDragPayload={setDragPayload}
                          onSelectMove={setSelectedMove}
                          onMoveMedia={handleMoveMedia}
                          onDropFiles={handleDropFiles}
                          onRemoveMedia={handleRemoveMedia}
                          onSelectImage={setLightboxItem}
                          compactDropLabel={`Drop image in ${month.name} ${block.year} or tap to add`}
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
              editMode={editMode}
              dragPayload={dragPayload}
              selectedMove={selectedMove}
              onSetDragPayload={setDragPayload}
              onSelectMove={setSelectedMove}
              onMoveMedia={handleMoveMedia}
              onDropFiles={handleDropFiles}
              onRemoveMedia={handleRemoveMedia}
              onSelectImage={setLightboxItem}
              onReorderEntry={handleReorderEntry}
            />

            <MediaSlot
              sectionId="closing"
              entryIndex={null}
              items={layout.closingThoughts.media}
              numberMap={numberMap}
              editMode={editMode}
              dragPayload={dragPayload}
              selectedMove={selectedMove}
              onSetDragPayload={setDragPayload}
              onSelectMove={setSelectedMove}
              onMoveMedia={handleMoveMedia}
              onDropFiles={handleDropFiles}
              onRemoveMedia={handleRemoveMedia}
              onSelectImage={setLightboxItem}
              compactDropLabel="Drop image in Closing Thoughts or tap to add"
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
                Reusable Image Generation Prompt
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

          {/* Extra Images Section at the End */}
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
              editMode={editMode}
              dragPayload={dragPayload}
              selectedMove={selectedMove}
              onSetDragPayload={setDragPayload}
              onSelectMove={setSelectedMove}
              onMoveMedia={handleMoveMedia}
              onDropFiles={handleDropFiles}
              onRemoveMedia={handleRemoveMedia}
              onSelectImage={setLightboxItem}
              compactDropLabel="Drop extra images here or tap to add"
            />
          </div>
        </section>
      </main>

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
  )
}
