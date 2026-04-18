import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { saveSession } from '../services/auth'
import dualConnectLogo from '../assets/logo-texto.jfif'

function LoginPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: 'alumno1@example.com',
    password: 'password',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/login', form)
      saveSession(response.data.access_token, response.data.user)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo iniciar sesion con JWT.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <header className="login-topbar">
        <div className="brand-wrap">
          <img className="brand-logo" src={dualConnectLogo} alt="DualConnect" />
        </div>
        <p className="brand-tagline">Conectando Centros, Empresas y Alumnos</p>
      </header>

      <main className="login-main">
        <section className="login-panel" aria-label="Formulario de inicio de sesion">
          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="email" className="sr-only">Correo electronico</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Correo electronico"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />

            <label htmlFor="password" className="sr-only">Contrasena</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Contrasena"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />

            {error ? <p className="error-box">{error}</p> : null}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Entrando...' : 'Iniciar Sesion'}
            </button>
          </form>

          <p className="login-link-text">
            No tienes cuenta? <a href="#">Crea una cuenta</a>
          </p>
        </section>
      </main>
    </div>
  )
}

export default LoginPage
