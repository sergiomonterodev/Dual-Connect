import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

function DashboardPage() {
  const navigate = useNavigate()
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('dualconnect_user') || 'null')
    } catch {
      return null
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('dualconnect_user')
    navigate('/login')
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
