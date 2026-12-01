import { useCallback, useEffect, useState } from 'react'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAuth } from './hooks/useAuth'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { VerifyOtpPage } from './pages/VerifyOtpPage'

const PENDING_EMAIL_KEY = 'school_pending_admin_email'
const KNOWN_ROUTES = new Set(['/login', '/verify-otp', '/dashboard'])

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [pendingEmail, setPendingEmail] = useState(
    () => sessionStorage.getItem(PENDING_EMAIL_KEY) || ''
  )
  const { user, loading, setUser, signOut } = useAuth()

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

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

  const handleOtpSent = useCallback((email) => {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email)
    setPendingEmail(email)
  }, [])

  const handleClearPendingEmail = useCallback(() => {
    sessionStorage.removeItem(PENDING_EMAIL_KEY)
    setPendingEmail('')
  }, [])

  const isKnownRoute = KNOWN_ROUTES.has(pathname)
  const effectivePath = isKnownRoute ? pathname : user ? '/dashboard' : '/login'

  useEffect(() => {
    if (!loading && !isKnownRoute) {
      window.history.replaceState(null, '', effectivePath)
    }
  }, [loading, isKnownRoute, effectivePath])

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

  if (effectivePath === '/login') {
    return (
      <LoginPage
        user={user}
        loading={loading}
        onNavigate={navigate}
        onOtpSent={handleOtpSent}
      />
    )
  }

  if (effectivePath === '/verify-otp') {
    return (
      <VerifyOtpPage
        user={user}
        loading={loading}
        pendingEmail={pendingEmail}
        onVerified={setUser}
        onClearPendingEmail={handleClearPendingEmail}
        onNavigate={navigate}
      />
    )
  }

  return (
    <ProtectedRoute user={user} loading={loading} onRedirect={(to) => navigate(to, { replace: true })}>
      <DashboardPage user={user} onSignOut={signOut} onNavigate={navigate} />
    </ProtectedRoute>
  )
}

export default App
