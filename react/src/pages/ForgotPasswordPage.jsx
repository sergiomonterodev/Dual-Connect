import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import BrandHeader from '../components/BrandHeader'

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [token, setToken] = useState('')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible')
          }
        })
      },
      { threshold: 0.1 }
    )

    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))

    return () => observer.disconnect()
  }, [token])

  const getRevealDelayClass = (index) => {
    const delays = ['', 'reveal--delay-1', 'reveal--delay-2', 'reveal--delay-3']
    return delays[index % delays.length]
  }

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
        <section className="login-panel reveal" aria-label="Recuperar contraseña">
          <h2 className="login-panel__title reveal">Recuperar contraseña</h2>

          {!token ? (
            <form onSubmit={handleSubmit} className="login-form">
              <label htmlFor="email" className="visually-hidden">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Correo electrónico"
                className={`form-control reveal ${getRevealDelayClass(1)}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />

              {error && <p className="alert alert-danger py-2 mb-0 reveal reveal--delay-2">{error}</p>}

              <button type="submit" className="btn btn-primary w-100 reveal reveal--delay-3" disabled={loading}>
                {loading ? 'Enviando...' : 'Solicitar recuperación'}
              </button>
            </form>
          ) : (
            <div className="forgot-password__token-box reveal reveal--delay-1">
              <p className="forgot-password__info reveal reveal--delay-1">
                En producción recibirías este enlace por email. Tu token de recuperación es:
              </p>
              <code className="forgot-password__token reveal reveal--delay-2">{token}</code>
              <p className="forgot-password__info reveal reveal--delay-2">
                Cópialo y úsalo en la pantalla de restablecimiento de contraseña.
              </p>
              <Link to="/reset-password" className="btn btn-primary w-100 forgot-password__reset-link reveal reveal--delay-3">
                Restablecer contraseña
              </Link>
            </div>
          )}

          <p className="login-link-text reveal reveal--delay-3">
            <Link to="/login">Volver al inicio de sesión</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default ForgotPasswordPage
