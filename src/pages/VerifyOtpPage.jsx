import { useEffect, useRef, useState } from 'react'
import { sendOtp, verifyOtp } from '../services/authService'

const OTP_LENGTH = 4

function maskEmail(email = '') {
  const [local, domain] = String(email).split('@')
  if (!local || !domain) return email
  const prefix = local.slice(0, Math.min(4, local.length))
  return `${prefix}****@${domain}`
}

export function VerifyOtpPage({
  user,
  loading,
  pendingEmail,
  onVerified,
  onClearPendingEmail,
  onNavigate,
}) {
  const [digits, setDigits] = useState(() => Array(OTP_LENGTH).fill(''))
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(30)
  const inputRefs = useRef([])

  useEffect(() => {
    if (!loading && user) {
      onNavigate('/dashboard', { replace: true })
    }
  }, [loading, user, onNavigate])

  useEffect(() => {
    if (!loading && !user && !pendingEmail) {
      onNavigate('/', { replace: true })
    }
  }, [loading, user, pendingEmail, onNavigate])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const handleDigitChange = (idx, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, '')
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev]
        next[idx] = ''
        return next
      })
      return
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, OTP_LENGTH).split('')
      setDigits((prev) => {
        const next = [...prev]
        for (let i = 0; i < OTP_LENGTH; i += 1) {
          if (i >= idx && pasted[i - idx] !== undefined) {
            next[i] = pasted[i - idx]
          }
        }
        return next
      })
      const focusIdx = Math.min(idx + pasted.length, OTP_LENGTH - 1)
      inputRefs.current[focusIdx]?.focus()
      return
    }

    setDigits((prev) => {
      const next = [...prev]
      next[idx] = cleaned
      return next
    })
    if (idx < OTP_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus()
    }
  }

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH)
    if (!text) return
    e.preventDefault()
    const next = Array(OTP_LENGTH).fill('')
    for (let i = 0; i < text.length; i += 1) {
      next[i] = text[i]
    }
    setDigits(next)
    const focusIdx = Math.min(text.length, OTP_LENGTH - 1)
    inputRefs.current[focusIdx]?.focus()
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const cleanOtp = digits.join('')
    if (!/^\d{4}$/.test(cleanOtp)) {
      return
    }

    setSubmitting(true)
    try {
      const verifiedUser = await verifyOtp(pendingEmail, cleanOtp)
      onClearPendingEmail()
      onVerified(verifiedUser)
      onNavigate('/dashboard', { replace: true })
    } catch {
      // keep silent in UI
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    try {
      await sendOtp(pendingEmail)
      setCooldown(30)
    } catch {
      // keep silent in UI
    } finally {
      setResending(false)
    }
  }

  const handleBack = () => {
    onClearPendingEmail()
    onNavigate('/', { replace: true })
  }

  if (!pendingEmail) {
    return null
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F7] px-4 py-10 text-slate-900">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-4 flex items-center">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Back"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 bg-[#F5F5F7]/70 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 19.5 8.25 12l7.5-7.5"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleVerify} className="space-y-5">
          <p className="text-center text-xs font-medium text-slate-500">
            4-digit OTP sent to {maskEmail(pendingEmail)}
          </p>

          <div className="flex justify-center gap-3" onPaste={handlePaste}>
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el
                }}
                type="text"
                inputMode="numeric"
                autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                maxLength={1}
                aria-label={`Digit ${idx + 1}`}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="h-12 w-12 rounded-2xl border border-slate-200 bg-[#F5F5F7]/70 text-center text-lg font-semibold text-slate-900 transition focus:border-[#007AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center rounded-2xl bg-[#007AFF] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0066D6] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? '...' : 'Verify'}
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="flex w-full items-center justify-center py-1 text-xs font-medium text-[#007AFF] transition hover:text-[#0051D5] disabled:cursor-not-allowed disabled:text-slate-400"
          >
            {cooldown > 0 ? `Resend OTP (${cooldown}s)` : resending ? '...' : 'Resend OTP'}
          </button>
        </form>
      </div>
    </main>
  )
}
