import { useEffect, useState } from 'react'
import { sendOtp } from '../services/authService'

export function LoginPage({ user, loading, onNavigate, onOtpSent, onDirectLogin }) {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading && user) {
      onNavigate('/dashboard', { replace: true })
    }
  }, [loading, user, onNavigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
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
    } catch (err) {
      if (err.status !== 400 && err.status !== 403) {
        setError(err.message || 'Unable to send verification code.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F5F5F7] px-4 py-12 text-slate-900">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              aria-label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full rounded-2xl border border-slate-200 bg-[#F5F5F7]/70 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-[#007AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-2xl bg-[#007AFF] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0066D6] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </main>
  )
}
