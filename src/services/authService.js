const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? 'https://school-tjs4.onrender.com' : '')
).replace(/\/$/, '')

export async function sendOtp(email) {
  const res = await fetch(`${API_BASE}/api/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email }),
  })

  if (res.status === 204) {
    return { silent: true }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Failed to send verification code.')
    err.status = res.status
    throw err
  }

  return data
}

export async function verifyOtp(email, otp) {
  const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, otp }),
  })

  if (res.status === 204) {
    return { silent: true }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Invalid or expired verification code.')
    err.status = res.status
    throw err
  }

  return data.user
}

export async function fetchCurrentAdmin() {
  const res = await fetch(`${API_BASE}/api/auth/me`, {
    method: 'GET',
    credentials: 'include',
  })

  if (res.status === 401 || res.status === 403) {
    return null
  }

  if (!res.ok) {
    throw new Error('Failed to verify session')
  }

  const data = await res.json()
  return data.user ?? null
}

export async function fetchDashboardData() {
  const res = await fetch(`${API_BASE}/api/dashboard`, {
    method: 'GET',
    credentials: 'include',
  })

  if (res.status === 401 || res.status === 403) {
    const err = new Error('Unauthorized')
    err.status = res.status
    throw err
  }

  if (!res.ok) {
    throw new Error('Failed to load dashboard')
  }

  return res.json()
}

export async function saveDashboardLayout(timelineYears, closingThoughts, extraImages = []) {
  const res = await fetch(`${API_BASE}/api/dashboard/layout`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ timelineYears, closingThoughts, extraImages }),
  })

  if (res.status === 401 || res.status === 403) {
    const err = new Error('Unauthorized')
    err.status = res.status
    throw err
  }

  if (res.status === 204) {
    return { silent: true }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Failed to save layout')
    err.status = res.status
    throw err
  }

  return data
}

export async function unlockDashboardContent(secret) {
  const res = await fetch(`${API_BASE}/api/dashboard/unlock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ secret }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Incorrect password.')
    err.status = res.status
    throw err
  }

  return data
}

export async function logoutAdmin() {
  await fetch(`${API_BASE}/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  })
}
