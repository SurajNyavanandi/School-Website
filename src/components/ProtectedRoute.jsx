import { useEffect } from 'react'

export function ProtectedRoute({ user, loading, onRedirect, children }) {
  useEffect(() => {
    if (!loading && !user) {
      onRedirect('/login')
    }
  }, [loading, user, onRedirect])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F5F7] text-slate-600">
        <div className="flex items-center gap-3 text-sm font-medium">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-[#007AFF]" />
          Verifying session...
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return children
}
