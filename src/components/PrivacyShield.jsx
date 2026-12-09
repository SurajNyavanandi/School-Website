import { useEffect } from 'react'

export function PrivacyShield({ userEmail = 'Secure School Portal', allowEdit = false, children }) {
  useEffect(() => {
    if (allowEdit) return

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      const mod = e.ctrlKey || e.metaKey

      if (
        e.key === 'PrintScreen' ||
        e.key === 'F12' ||
        (mod && ['p', 's', 'u', 'c', 'x', 'a', 'i'].includes(key)) ||
        (mod && e.shiftKey && ['s', 'i', 'j', 'c', '3', '4', '5', 'p'].includes(key))
      ) {
        e.preventDefault()
      }
    }

    const handleCopy = (e) => {
      if (!allowEdit && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault()
      }
    }

    const handleContextMenu = (e) => {
      if (!allowEdit && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('copy', handleCopy)
    document.addEventListener('contextmenu', handleContextMenu)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [allowEdit])

  const today = new Date().toLocaleDateString()
  const watermarkText = `${userEmail} · ${today}`

  return (
    <div
      className={allowEdit ? 'relative' : 'protected-content relative select-none'}
      onContextMenu={(e) => {
        if (!allowEdit && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
          e.preventDefault()
        }
      }}
      onCopy={(e) => {
        if (!allowEdit && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
          e.preventDefault()
        }
      }}
      onCut={(e) => {
        if (!allowEdit && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
          e.preventDefault()
        }
      }}
    >
      <div>{children}</div>

      {/* Subtle Diagonal Traceable Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden opacity-[0.045] select-none"
      >
        <div className="grid h-full w-full -rotate-24 scale-125 grid-cols-2 gap-16 p-6">
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className="flex items-center justify-center whitespace-nowrap text-xs font-bold tracking-wider text-slate-900"
            >
              {watermarkText}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}