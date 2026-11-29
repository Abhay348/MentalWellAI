// Thin fetch wrapper: adds the JWT, turns errors into readable messages.
const BASE = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'mw_token'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

function messageFrom(data, status) {
  const d = data?.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d)) {
    return d.map((e) => `${(e.loc || []).slice(1).join('.') || 'input'}: ${e.msg}`).join('; ')
  }
  return `Request failed (${status})`
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError('Cannot reach the server. Please check that the backend is running.', 0)
  }
  if (res.status === 204) return null
  let data = null
  try { data = await res.json() } catch { /* empty body */ }
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('mw-unauthorized'))
    throw new ApiError(messageFrom(data, res.status), res.status)
  }
  return data
}

export const api = {
  register: (b) => request('/register', { method: 'POST', body: b }),
  login: (b) => request('/login', { method: 'POST', body: b }),
  me: () => request('/me'),
  deleteAccount: () => request('/account', { method: 'DELETE' }),
  createAssessment: (b) => request('/assessment', { method: 'POST', body: b }),
  getAssessment: (id) => request(`/assessment/${id}`),
  latestAssessment: () => request('/assessment/latest'),
  deleteAssessment: (id) => request(`/assessment/${id}`, { method: 'DELETE' }),
  deleteAllAssessments: () => request('/assessments', { method: 'DELETE' }),
  history: () => request('/history'),
  dashboard: () => request('/dashboard'),
  analytics: () => request('/analytics'),
  modelPerformance: () => request('/model-performance'),
}
