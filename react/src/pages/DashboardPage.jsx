import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { clearSession, getUser } from '../services/auth'

function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getUser())

  useEffect(() => {
    let active = true

    const loadCurrentUser = async () => {
      try {
        const response = await api.get('/me')
        if (active) {
          setUser(response.data.user)
        }
      } catch {
        clearSession()
        navigate('/login', { replace: true })
      }
    }

    loadCurrentUser()

    return () => {
      active = false
    }
  }, [navigate])

  const handleLogout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // Si el token ya expiró, igualmente se limpia sesión local.
    } finally {
      clearSession()
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">DualConnect</p>
        <h1>Bienvenido{user?.nombre ? `, ${user.nombre}` : ''}</h1>
        <p className="hint">Login inicial funcionando. Siguiente paso: proteger rutas por rol y token.</p>

        <div className="user-meta">
          <p><strong>Email:</strong> {user?.email || '-'}</p>
          <p><strong>Rol:</strong> {user?.rol || '-'}</p>
        </div>

        <button type="button" onClick={handleLogout}>Cerrar sesion</button>
      </section>
    </main>
  )
}

export default DashboardPage
