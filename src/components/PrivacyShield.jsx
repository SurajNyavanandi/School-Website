import { useCallback, useEffect, useRef, useState } from 'react'

const INACTIVITY_TIMEOUT_MS = 10_000

export function PrivacyShield({ userEmail, allowEdit = false, children }) {
  const [obscured, setObscured] = useState(false)
  const inactivityTimerRef = useRef(null)

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current)
    }
    inactivityTimerRef.current = setTimeout(() => {
      setObscured(true)
    }, INACTIVITY_TIMEOUT_MS)
  }, [])

  useEffect(() => {
    resetInactivityTimer()

    const handleActivity = () => {
      if (!document.hidden) {
        resetInactivityTimer()
      }
    }
    const handleVisibility = () => {
      if (document.hidden) {
        setObscured(true)
      }
    }
    const handleBlur = () => {
      setObscured(true)
    }
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      const mod = e.ctrlKey || e.metaKey

      if (
        e.key === 'PrintScreen' ||
        e.key === 'F12' ||
        (mod && ['p', 's', 'u', 'c'].includes(key)) ||
        (mod && e.shiftKey && ['s', 'i', 'j', 'c', '3', '4', '5'].includes(key))
      ) {
        e.preventDefault()
        if (
          e.key === 'PrintScreen' ||
          (mod && e.shiftKey && ['s', '3', '4', '5'].includes(key))
        ) {
          setObscured(true)
        }
      }
      handleActivity()
    }

    const activityEvents = ['mousemove', 'mousedown', 'touchstart', 'scroll', 'pointerdown']
    for (const eventName of activityEvents) {
      window.addEventListener(eventName, handleActivity, { passive: true })
    }
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('blur', handleBlur)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current)
      }
      for (const eventName of activityEvents) {
        window.removeEventListener(eventName, handleActivity)
      }
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [resetInactivityTimer])

  const handleResume = () => {
    setObscured(false)
    resetInactivityTimer()
  }

  const today = new Date().toLocaleDateString()
  const watermarkText = `${userEmail} · ${today}`

  return (
    <div
      className={allowEdit ? 'relative' : 'protected-content relative'}
      onContextMenu={(e) => {
        if (!allowEdit) e.preventDefault()
      }}
      onCopy={(e) => {
        if (!allowEdit) e.preventDefault()
      }}
      onCut={(e) => {
        if (!allowEdit) e.preventDefault()
      }}
    >
      {children}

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

      {/* Minimal Tap to Resume Screen */}
      {obscured && (
        <div
          onClick={handleResume}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#F5F5F7]/98 px-6 text-center backdrop-blur-2xl"
        >
          <p className="text-sm font-medium text-slate-600">Tap to resume</p>
        </div>
      )}
    </div>
  )
}
