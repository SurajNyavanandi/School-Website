import { useEffect, useState } from 'react'

export function PrivacyShield({ userEmail = 'Secure School Portal', allowEdit = false, children }) {
  const [showScreenshotModal, setShowScreenshotModal] = useState(false)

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
        setShowScreenshotModal(true)
      }
    }

    const handleCopy = (e) => {
      if (!allowEdit && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault()
        setShowScreenshotModal(true)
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
      <div className={`transition-all duration-300 ${showScreenshotModal ? 'filter blur-2xl select-none pointer-events-none' : ''}`}>
        {children}
      </div>

      {/* Screenshot Warning Modal */}
      {showScreenshotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 max-w-sm w-full text-center relative animate-scaleUp">
            <button
              onClick={() => setShowScreenshotModal(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              ✕
            </button>

            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
              📸
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Security Notice
            </h3>

            <p className="text-slate-600 text-sm mb-6 leading-relaxed font-medium">
              Screenshot tiskoku nenu evvi emi delete cheyyanu ok na
            </p>

            <button
              onClick={() => setShowScreenshotModal(false)}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl shadow-lg shadow-blue-500/25 transition-all text-sm cursor-pointer"
            >
              Got it, Close
            </button>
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