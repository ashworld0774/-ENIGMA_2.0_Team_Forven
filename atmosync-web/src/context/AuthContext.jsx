import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem('atmosync_token')
    const savedUser = localStorage.getItem('atmosync_user')
    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (userData, userToken) => {
    localStorage.setItem('atmosync_token', userToken)
    localStorage.setItem('atmosync_user', JSON.stringify(userData))
    setToken(userToken)
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('atmosync_token')
    localStorage.removeItem('atmosync_user')
    setToken(null)
    setUser(null)
  }

  const isLoggedIn = !!token

  return (
    <AuthContext.Provider value={{ user, token, isLoggedIn, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}