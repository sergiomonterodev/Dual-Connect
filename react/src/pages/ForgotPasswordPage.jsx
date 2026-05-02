import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import BrandHeader from '../components/BrandHeader'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [token, setToken] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setToken('')
    setLoading(true)

    try {
      const response = await api.post('/password/forgot', { email })
      setToken(response.data.token)
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo procesar la solicitud.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <BrandHeader />

      <main className="login-main">
        <section className="login-panel" aria-label="Recuperar contraseña">
          <h2 className="login-panel__title">Recuperar contraseña</h2>

          {!token ? (
            <form onSubmit={handleSubmit} className="login-form">
              <label htmlFor="email" className="sr-only">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />

              {error && <p className="error-box">{error}</p>}

              <button type="submit" className="login-button" disabled={loading}>
                {loading ? 'Enviando...' : 'Solicitar recuperación'}
              </button>
            </form>
          ) : (
            <div className="forgot-password__token-box">
              <p className="forgot-password__info">
                En producción recibirías este enlace por email. Tu token de recuperación es:
              </p>
              <code className="forgot-password__token">{token}</code>
              <p className="forgot-password__info">
                Cópialo y úsalo en la pantalla de restablecimiento de contraseña.
              </p>
              <Link to="/reset-password" className="login-button forgot-password__reset-link">
                Restablecer contraseña
              </Link>
            </div>
          )}

          <p className="login-link-text">
            <Link to="/login">Volver al inicio de sesión</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default ForgotPasswordPage
