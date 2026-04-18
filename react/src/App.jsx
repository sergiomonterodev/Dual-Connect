import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import { isAuthenticated, subscribeAuthChange } from './services/auth'
import './App.css'

function App() {
  const [hasToken, setHasToken] = useState(() => isAuthenticated())

  useEffect(() => {
    const updateAuth = () => {
      setHasToken(isAuthenticated())
    }

    const unsubscribe = subscribeAuthChange(updateAuth)
    window.addEventListener('storage', updateAuth)

    return () => {
      unsubscribe()
      window.removeEventListener('storage', updateAuth)
    }
  }, [])

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={hasToken ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route
        path="/dashboard"
        element={hasToken ? <DashboardPage /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
