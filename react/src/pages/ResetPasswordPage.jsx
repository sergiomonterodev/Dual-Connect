import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import BrandHeader from '../components/BrandHeader'

function ResetPasswordPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: '',
    token: '',
    password: '',
    password_confirmation: '',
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
      await api.post('/password/reset', form)
      navigate('/login', { state: { successMessage: 'Contraseña actualizada. Ya puedes iniciar sesión.' } })
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo restablecer la contraseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <BrandHeader />

      <main className="login-main">
        <section className="login-panel" aria-label="Restablecer contraseña">
          <h2 className="login-panel__title">Restablecer contraseña</h2>

          <form onSubmit={handleSubmit} className="login-form">
            <label htmlFor="email" className="visually-hidden">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Correo electrónico"
              className="form-control"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />

            <label htmlFor="token" className="visually-hidden">Token de recuperación</label>
            <input
              id="token"
              name="token"
              type="text"
              placeholder="Token de recuperación"
              className="form-control"
              value={form.token}
              onChange={handleChange}
              required
              autoComplete="off"
            />

            <label htmlFor="password" className="visually-hidden">Nueva contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Nueva contraseña"
              className="form-control"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />

            <label htmlFor="password_confirmation" className="visually-hidden">Confirmar contraseña</label>
            <input
              id="password_confirmation"
              name="password_confirmation"
              type="password"
              placeholder="Confirmar contraseña"
              className="form-control"
              value={form.password_confirmation}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />

            {error && <p className="alert alert-danger py-2 mb-0">{error}</p>}

            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? 'Guardando...' : 'Restablecer contraseña'}
            </button>
          </form>

          <p className="login-link-text">
            <Link to="/login">Volver al inicio de sesión</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default ResetPasswordPage
