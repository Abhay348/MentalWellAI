import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, tokenStore } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!tokenStore.get()) // only "loading" if we have a token to verify

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  // Validate a stored token on first load
  useEffect(() => {
    if (!tokenStore.get()) return
    api.me().then(setUser).catch(() => tokenStore.clear()).finally(() => setLoading(false))
  }, [])

  // api.js fires this event when the server says the token is no longer valid
  useEffect(() => {
    window.addEventListener('mw-unauthorized', logout)
    return () => window.removeEventListener('mw-unauthorized', logout)
  }, [logout])

  const authenticate = async (call, body) => {
    const res = await call(body)
    tokenStore.set(res.access_token)
    setUser(res.user)
    return res.user
  }

  const value = useMemo(() => ({
    user, loading, logout,
    login: (b) => authenticate(api.login, b),
    register: (b) => authenticate(api.register, b),
  }), [user, loading, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
