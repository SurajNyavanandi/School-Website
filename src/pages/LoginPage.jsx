import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Loader2, Mail } from 'lucide-react'
import { sendOtp } from '../services/authService'

const EASE = [0.2, 0.7, 0.2, 1]

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
.font-body { font-family: 'Poppins', system-ui, sans-serif; }
`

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

export function LoginPage({ user, loading, onNavigate, onOtpSent, onDirectLogin }) {
  const reduce = useReducedMotion()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      onNavigate('/dashboard', { replace: true })
    }
  }, [loading, user, onNavigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = email.trim().toLowerCase()
    if (!trimmed) {
      return
    }

    setSubmitting(true)
    try {
      const result = await sendOtp(trimmed)
      if (result?.silent) {
        return
      }
      if (result?.directLogin && result?.user) {
        onDirectLogin(result.user)
        onNavigate('/dashboard', { replace: true })
        return
      }
      onOtpSent(trimmed, Boolean(result?.devFallback))
      onNavigate('/verify-otp')
    } catch {
      // keep silent in UI
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="font-body relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#F5F5F7] px-4 py-10 text-slate-900">
      <style>{STYLES}</style>

      <Orb
        reduce={reduce}
        className="-left-24 -top-24 h-72 w-72 bg-[#5AC8FA]/50"
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        duration={9}
      />
      <Orb
        reduce={reduce}
        className="-bottom-24 -right-20 h-80 w-80 bg-[#007AFF]/40"
        animate={{ x: [0, -36, 0], y: [0, -28, 0] }}
        duration={11}
      />

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative w-full max-w-sm"
      >
        <div className="rounded-[28px] border border-white/70 bg-white/75 p-6 shadow-[0_30px_60px_-30px_rgba(0,122,255,0.45)] backdrop-blur-xl sm:p-7">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                aria-label="Email"
                placeholder="Enter gmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block h-12 w-full rounded-2xl border border-slate-200 bg-white/80 pl-11 pr-4 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 transition focus:border-[#007AFF] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#007AFF]/15"
              />
            </div>

            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-[#007AFF] to-[#0051D5] px-4 text-sm font-semibold text-white shadow-lg shadow-[#007AFF]/30 transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  Send
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </main>
  )
}