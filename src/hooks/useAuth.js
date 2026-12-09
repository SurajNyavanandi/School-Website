import { useCallback, useEffect, useState } from 'react'
import { fetchCurrentAdmin, logoutAdmin } from '../services/authService'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    fetchCurrentAdmin()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser)
        }
      })
      .catch(() => {
        if (active) {
          setUser(null)
        }
      })
      .finally(() => {
        if (active) {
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
