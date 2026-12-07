import { useEffect, useState } from 'react'
import { sendOtp, verifyOtp } from '../services/authService'

export function VerifyOtpPage({
  user,
  loading,
  pendingEmail,
  devFallback = false,
  onVerified,
  onClearPendingEmail,
  onNavigate,
}) {
  const [otp, setOtp] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(30)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  useEffect(() => {
    if (!loading && user) {
      onNavigate('/dashboard', { replace: true })
    }
  }, [loading, user, onNavigate])

  useEffect(() => {
    if (!loading && !user && !pendingEmail) {
      onNavigate('/login', { replace: true })
    }
  }, [loading, user, pendingEmail, onNavigate])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')

    const cleanOtp = otp.trim()
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter the 6-digit verification code.')
      return
    }

    setSubmitting(true)
    try {
      const verifiedUser = await verifyOtp(pendingEmail, cleanOtp)
      onClearPendingEmail()
      onVerified(verifiedUser)
      onNavigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setInfo('')
    setResending(true)
    try {
      await sendOtp(pendingEmail)
      setInfo('A new verification code has been sent.')
      setCooldown(30)
    } catch (err) {
      setError(err.message || 'Unable to resend verification code.')
    } finally {
      setResending(false)
    }
  }

  const handleChangeEmail = () => {
    onClearPendingEmail()
    onNavigate('/login', { replace: true })
  }

  if (!pendingEmail) {
    return null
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
                d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Verify OTP</h1>
          <p className="mt-2 text-sm text-slate-500">
            {devFallback ? (
              <>
                Dev test mode for{' '}
                <span className="font-medium text-slate-900">{pendingEmail}</span>. Enter your
                dev verification code.
              </>
            ) : (
              <>
                Enter the 6-digit code sent to{' '}
                <span className="font-medium text-slate-900">{pendingEmail}</span>
              </>
            )}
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

        {info && (
          <div
            role="status"
            className="mb-5 rounded-2xl border border-[#007AFF]/20 bg-[#007AFF]/10 px-4 py-3 text-sm text-[#0051D5]"
          >
            {info}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="otp-code" className="block text-sm font-medium text-slate-700">
              6-Digit Code
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="mt-1.5 block w-full rounded-2xl border border-slate-200 bg-[#F5F5F7]/70 px-4 py-3 text-center text-xl font-semibold tracking-[0.4em] text-slate-900 placeholder-slate-400 focus:border-[#007AFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-2xl bg-[#007AFF] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0066D6] active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Verify & Sign In'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="font-medium text-[#007AFF] transition hover:text-[#0051D5] disabled:cursor-not-allowed disabled:text-slate-400"
          >
            {cooldown > 0 ? `Resend code (${cooldown}s)` : resending ? 'Sending...' : 'Resend code'}
          </button>

          <button
            type="button"
            onClick={handleChangeEmail}
            className="font-medium text-slate-500 transition hover:text-slate-800"
          >
            Use another email
          </button>
        </div>
      </div>
    </main>
  )
}
