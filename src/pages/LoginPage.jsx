import { useEffect, useState } from 'react'
import { sendOtp } from '../services/authService'

export function LoginPage({ user, loading, onNavigate, onOtpSent }) {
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
      setError('Please enter your Gmail address.')
      return
    }

    setSubmitting(true)
    try {
      await sendOtp(trimmed)
      onOtpSent(trimmed)
      onNavigate('/verify-otp')
    } catch (err) {
      if (err.status === 403) {
        setError('Access Denied. This email is not authorized.')
      } else {
        setError(err.message || 'Unable to send verification code.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F5F5F7] px-4 py-12 text-slate-900">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
            <svg
              className="h-6 w-6"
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
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign In</h1>
          <p className="mt-2 text-sm text-slate-500">
            Enter your authorized Gmail address to receive a one-time verification code.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700">
              Gmail Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@gmail.com"
              className="mt-1.5 block w-full rounded-2xl border border-slate-200 bg-[#F5F5F7]/70 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-[#007AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-2xl bg-[#007AFF] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0066D6] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Private access restricted to authorized accounts.
        </p>
      </div>
    </main>
  )
}
