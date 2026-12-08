import { useEffect, useRef, useState } from 'react'
import { motion, useAnimate, useReducedMotion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import { sendOtp, verifyOtp } from '../services/authService'

const OTP_LENGTH = 4
const EASE = [0.2, 0.7, 0.2, 1]

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
.font-body { font-family: 'Poppins', system-ui, sans-serif; }
`

function maskEmail(email = '') {
  const [local, domain] = String(email).split('@')
  if (!local || !domain) return email
  const prefix = local.slice(0, Math.min(4, local.length))
  return `${prefix}****@${domain}`
}

function Orb({ className, animate, duration, reduce }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      animate={reduce ? undefined : animate}
      transition={{ duration, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
    />
  )
}

export function VerifyOtpPage({
  user,
  loading,
  pendingEmail,
  onVerified,
  onClearPendingEmail,
  onNavigate,
}) {
  const reduce = useReducedMotion()
  const [digits, setDigits] = useState(() => Array(OTP_LENGTH).fill(''))
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(30)
  const inputRefs = useRef([])
  const [scope, animate] = useAnimate()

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

  const shake = () => {
    if (reduce) return
    animate(scope.current, { x: [0, -12, 12, -8, 8, 0] }, { duration: 0.45, ease: 'easeInOut' })
  }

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
      shake()
      return
    }

    setSubmitting(true)
    try {
      const verifiedUser = await verifyOtp(pendingEmail, cleanOtp)
      onClearPendingEmail()
      onVerified(verifiedUser)
      onNavigate('/dashboard', { replace: true })
    } catch {
      shake()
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
    <main className="font-body relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#F5F5F7] px-4 py-10 text-slate-900">
      <style>{STYLES}</style>

      <Orb
        reduce={reduce}
        className="-right-24 -top-24 h-72 w-72 bg-[#5AC8FA]/50"
        animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
        duration={10}
      />
      <Orb
        reduce={reduce}
        className="-bottom-24 -left-20 h-80 w-80 bg-[#007AFF]/40"
        animate={{ x: [0, 36, 0], y: [0, -26, 0] }}
        duration={12}
      />

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative w-full max-w-sm"
      >
        <div className="rounded-[28px] border border-white/70 bg-white/75 p-6 shadow-[0_30px_60px_-30px_rgba(0,122,255,0.45)] backdrop-blur-xl sm:p-7">
          <div className="mb-4 flex items-center">
            <motion.button
              type="button"
              onClick={handleBack}
              aria-label="Back"
              whileTap={reduce ? undefined : { scale: 0.9 }}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-600 shadow-sm transition hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </motion.button>
          </div>

          <form onSubmit={handleVerify} className="space-y-6">
            <p className="text-center text-xs font-medium text-slate-500">
              4-digit OTP sent to {maskEmail(pendingEmail)}
            </p>

            <div ref={scope} className="flex justify-center gap-3" onPaste={handlePaste}>
              {digits.map((digit, idx) => (
                <motion.div
                  key={idx}
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + idx * 0.07, duration: 0.5, ease: EASE }}
                >
                  <input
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
                    className={`h-14 w-14 rounded-2xl border bg-white text-center text-xl font-semibold text-slate-900 shadow-sm transition focus:outline-none focus:ring-4 focus:ring-[#007AFF]/15 ${
                      digit ? 'border-[#007AFF]' : 'border-slate-200 focus:border-[#007AFF]'
                    }`}
                  />
                </motion.div>
              ))}
            </div>

            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-linear-to-r from-[#007AFF] to-[#0051D5] px-4 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/30 transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? '...' : 'Verify'}
            </motion.button>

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
      </motion.div>
    </main>
  )
}