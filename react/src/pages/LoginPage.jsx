import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { saveSession } from '../services/auth'
import BrandHeader from '../components/BrandHeader'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const successMessage = location.state?.successMessage || ''
  const [form, setForm] = useState({
    email: '',
    password: '',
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
      <BrandHeader />

      <main className="login-main">
        <section className="login-panel" aria-label="Formulario de inicio de sesión">
          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="email" className="sr-only">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Correo electrónico"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />

            <label htmlFor="password" className="sr-only">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Contraseña"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />

            {successMessage && <p className="success-box">{successMessage}</p>}
            {error ? <p className="error-box">{error}</p> : null}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Entrando...' : 'Iniciar Sesión'}
            </button>
          </form>

          <p className="login-link-text">
            <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
          </p>

          <p className="login-link-text">
            ¿No tienes cuenta? <Link to="/register">Crea una cuenta</Link>
          </p>

          <p className="login-link-text">
            <Link to="/explorador">Ver vacantes sin registrarte</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default LoginPage
