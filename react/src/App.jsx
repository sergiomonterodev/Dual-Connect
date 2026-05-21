import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from './pages/DashboardPage'
import ExploradorPage from './pages/ExploradorPage'
import LandingPage from './pages/LandingPage'
import PlanesPage from './pages/PlanesPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import ProtectedRoute from './routes/ProtectedRoute'
import PublicOnlyRoute from './routes/PublicOnlyRoute'
import { isAuthenticated, subscribeAuthChange } from './services/auth'
import './App.css'

function App() {
  const [hasToken, setHasToken] = useState(() => isAuthenticated())

  useEffect(() => {
    const temaGuardado = localStorage.getItem('dualconnect_theme')
    if (temaGuardado === 'dark') {
      document.body.setAttribute('data-theme', 'dark')
      document.body.setAttribute('data-bs-theme', 'dark')
    }
  }, [])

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
      <Route path="/" element={hasToken ? <Navigate to="/dashboard" replace /> : <LandingPage />} />

      <Route element={<PublicOnlyRoute isAllowed={!hasToken} />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute isAllowed={hasToken} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>

      <Route path="/explorador" element={<ExploradorPage />} />
      <Route path="/planes" element={<PlanesPage />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
