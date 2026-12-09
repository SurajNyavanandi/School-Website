import { useCallback, useEffect, useState } from 'react'
import { ProtectedRoute } from './components/ProtectedRoute'
import { PrivacyShield } from './components/PrivacyShield'
import { useAuth } from './hooks/useAuth'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { VerifyOtpPage } from './pages/VerifyOtpPage'

const PENDING_EMAIL_KEY = 'school_pending_admin_email'
const PENDING_FALLBACK_KEY = 'school_pending_dev_fallback'
const KNOWN_ROUTES = new Set(['/', '/login', '/verify-otp', '/dashboard'])

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [pendingEmail, setPendingEmail] = useState(
    () => sessionStorage.getItem(PENDING_EMAIL_KEY) || ''
  )
  const [devFallback, setDevFallback] = useState(
    () => sessionStorage.getItem(PENDING_FALLBACK_KEY) === '1'
  )
  const { user, loading, setUser, signOut } = useAuth()

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (window.location.pathname === to && !window.location.search) {
      return
    }
    if (replace) {
      window.history.replaceState(null, '', to)
    } else {
      window.history.pushState(null, '', to)
    }
    setPathname(to)
  }, [])

  useEffect(() => {
    const requireFreshAuth = () => {
      sessionStorage.removeItem(PENDING_EMAIL_KEY)
      setPendingEmail('')
      signOut()
      window.history.replaceState(null, '', '/')
      setPathname('/')
    }

    const handlePopState = () => {
      if (window.__lightboxActive) return
      requireFreshAuth()
    }

    const handlePageShow = (e) => {
      if (e.persisted) {
        requireFreshAuth()
      }
    }

    window.addEventListener('popstate', handlePopState)
    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [signOut])

  const handleOtpSent = useCallback((email, isDevFallback = false) => {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email)
    sessionStorage.setItem(PENDING_FALLBACK_KEY, isDevFallback ? '1' : '0')
    setPendingEmail(email)
    setDevFallback(isDevFallback)
  }, [])

  const handleClearPendingEmail = useCallback(() => {
    sessionStorage.removeItem(PENDING_EMAIL_KEY)
    sessionStorage.removeItem(PENDING_FALLBACK_KEY)
    setPendingEmail('')
    setDevFallback(false)
  }, [])

  const isKnownRoute = KNOWN_ROUTES.has(pathname)
  let effectivePath = isKnownRoute ? pathname : (user ? '/dashboard' : '/')
  if (effectivePath === '/dashboard' && !user) {
    effectivePath = '/'
  }

  useEffect(() => {
    if (!loading && (!isKnownRoute || (pathname === '/dashboard' && !user))) {
      window.history.replaceState(null, '', effectivePath)
    }
  }, [loading, isKnownRoute, pathname, user, effectivePath])

  if (loading && !isKnownRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7] text-slate-600">
        <div className="flex items-center gap-3 text-sm font-medium">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-[#007AFF]" />
          Loading...
        </div>
      </div>
    )
  }

  if (effectivePath === '/' || effectivePath === '/login') {
    return (
      <PrivacyShield userEmail={user?.email || 'School Portal Public'}>
        <LoginPage
          user={user}
          loading={loading}
          onNavigate={navigate}
          onOtpSent={handleOtpSent}
          onDirectLogin={setUser}
        />
      </PrivacyShield>
    )
  }

  if (effectivePath === '/verify-otp') {
    return (
      <PrivacyShield userEmail={user?.email || 'School Portal Verification'}>
        <VerifyOtpPage
          user={user}
          loading={loading}
          pendingEmail={pendingEmail}
          devFallback={devFallback}
          onVerified={setUser}
          onClearPendingEmail={handleClearPendingEmail}
          onNavigate={navigate}
        />
      </PrivacyShield>
    )
  }

  return (
    <PrivacyShield userEmail={user?.email || 'School Admin'}>
      <ProtectedRoute user={user} loading={loading} onRedirect={(to) => navigate(to, { replace: true })}>
        <DashboardPage user={user} onSignOut={signOut} onNavigate={navigate} />
      </ProtectedRoute>
    </PrivacyShield>
  )
}

export default App
