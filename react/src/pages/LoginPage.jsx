import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { saveSession } from '../services/auth'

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
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">DualConnect</p>
        <h1>Acceso a la plataforma</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="email">Correo</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            autoComplete="email"
          />

          <label htmlFor="password">Contrasena</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
          />

          {error ? <p className="error-box">{error}</p> : null}

          <button type="submit" disabled={loading}>
            {loading ? 'Entrando...' : 'Iniciar sesion'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
