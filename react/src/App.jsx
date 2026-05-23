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
import { getTheme, toggleTheme } from './services/theme'
import iconModoClaro from './assets/modo-claro.png'
import iconModoNocturno from './assets/modo-nocturno.png'
import './App.css'

function App() {
  const [hasToken, setHasToken] = useState(() => isAuthenticated())
  const [theme, setTheme] = useState(() => getTheme())

  useEffect(() => {
    document.body.setAttribute('data-theme', theme)
    document.body.setAttribute('data-bs-theme', theme)
    localStorage.setItem('dualconnect_theme', theme)
  }, [theme])

  useEffect(() => {
    const syncTheme = () => setTheme(getTheme())
    window.addEventListener('storage', syncTheme)

    return () => {
      window.removeEventListener('storage', syncTheme)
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
    <>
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

      <button
        type="button"
        className="theme-floating-button"
        onClick={() => setTheme(toggleTheme())}
        aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
        title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
      >
        <img
          src={theme === 'dark' ? iconModoClaro : iconModoNocturno}
          alt=""
          className="theme-floating-button__icon"
          aria-hidden="true"
        />
      </button>
    </>
  )
}

export default App
