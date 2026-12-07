import { useCallback, useEffect, useState } from 'react'
import { logoutAdmin } from '../services/authService'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    logoutAdmin()
      .catch(() => {})
      .finally(() => {
        if (active) {
          setUser(null)
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const signOut = useCallback(async () => {
    await logoutAdmin().catch(() => {})
    setUser(null)
  }, [])

  return { user, loading, setUser, signOut }
}
