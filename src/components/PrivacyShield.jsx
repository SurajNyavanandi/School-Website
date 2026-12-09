import { useEffect, useState } from 'react'

export function PrivacyShield({ userEmail = 'Secure School Portal', allowEdit = false, children }) {
  const [showWarning, setShowWarning] = useState(false)
  const [isBlurred, setIsBlurred] = useState(false)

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
        setShowWarning(true)
        setTimeout(() => setShowWarning(false), 3000)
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

    // Mobile app switching / background blur / screenshot curtain detection
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setIsBlurred(true)
      } else {
        setIsBlurred(false)
      }
    }

    const handleBlur = () => {
      setIsBlurred(true)
    }

    const handleFocus = () => {
      setIsBlurred(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('copy', handleCopy)
    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleBlur)
    window.addEventListener('focus', handleFocus)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('focus', handleFocus)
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
      <div className={`transition-all duration-300 ${isBlurred ? 'filter blur-2xl opacity-20' : ''}`}>
        {children}
      </div>

      {/* Mobile & Desktop App Switch / Screenshot Privacy Curtain */}
      {isBlurred && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 text-center text-white pointer-events-none">
          <div className="max-w-xs space-y-2">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center mx-auto text-xl font-bold">
              🔒
            </div>
            <h3 className="font-semibold text-lg">Secure Session Protected</h3>
            <p className="text-xs text-slate-400">Content hidden during app switch or external capture attempt.</p>
          </div>
        </div>
      )}

      {/* Screenshot / Security Warning Banner */}
      {showWarning && (
        <div className="fixed inset-x-0 top-6 z-50 flex justify-center px-4 pointer-events-none">
          <div className="bg-slate-900/95 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-md border border-slate-700 text-sm font-semibold animate-bounce">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            Screenshots and copying are disabled for security reasons.
          </div>
        </div>
      )}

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