import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import BrandHeader from '../components/BrandHeader'
import LandingCarousel from '../components/LandingCarousel'
import { PLANES_EMPRESA, PLANES_CENTRO } from '../services/plan'

const FEATURES_EMPRESA = {
  start:  ['3 vacantes activas', '40 candidaturas/mes', 'Gestión de candidatos', '1 usuario'],
  growth: ['12 vacantes activas', '220 candidaturas/mes', 'Evaluación de alumnos', '3 usuarios'],
  pro:    ['Vacantes ilimitadas', 'Candidaturas ilimitadas', 'Evaluación de alumnos', '10 usuarios', 'Soporte prioritario'],
}

const FEATURES_CENTRO = {
  esencial: ['120 alumnos', '8 convenios', 'Seguimiento básico'],
  plus:     ['400 alumnos', '30 convenios', 'Exportación CSV', 'Seguimiento avanzado'],
  avanzado: ['Alumnos ilimitados', 'Convenios ilimitados', 'Exportación CSV', 'Historial extendido', 'Soporte prioritario'],
}

function LandingPage() {
  const [stats, setStats] = useState({ centros: 0, empresas: 0, alumnos: 0, vacantes_abiertas: 0 })
  const [planesTab, setPlanesTab] = useState('empresas')

  useEffect(() => {
    let active = true
    api.get('/stats')
      .then((res) => { if (active) setStats(res.data) })
      .catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    const revealNowIfInView = (element) => {
      const rect = element.getBoundingClientRect()
      const inView = rect.top < window.innerHeight * 0.95 && rect.bottom > 0
      if (inView) {
        element.classList.add('reveal--visible')
      }
    }

    const pendingReveal = Array.from(document.querySelectorAll('.reveal:not(.reveal--visible)'))

    pendingReveal.forEach(revealNowIfInView)

    if (!('IntersectionObserver' in window)) {
      pendingReveal.forEach((el) => el.classList.add('reveal--visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' }
    )

    document.querySelectorAll('.reveal:not(.reveal--visible)').forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [planesTab])

  const planesEmpresa = Object.entries(PLANES_EMPRESA)
  const planesCentro = Object.entries(PLANES_CENTRO)

  return (
    <div className="landing-page">
      <BrandHeader variant="marketing" />

      <section className="landing-hero">
        <h1 className="reveal">Conecta tu futuro profesional</h1>
        <p className="reveal reveal--delay-1">La plataforma que une centros educativos, empresas y alumnos de FP Dual.</p>
        <div className="landing-hero__actions reveal reveal--delay-2">
          <Link to="/register" className="btn btn-primary btn-lg">Crear cuenta gratis</Link>
          <Link to="/login" className="btn btn-outline-primary btn-lg">Iniciar sesión</Link>
          <Link to="/explorador" className="btn btn-outline-secondary btn-lg">Ver vacantes</Link>
        </div>
      </section>

      <section className="landing-planes reveal">
        <h2>Planes y precios</h2>
        <p>Elige el plan que mejor se adapte a tu organización.</p>

        <div className="planes-tabs">
          <button
            type="button"
            className={`planes-tabs__btn${planesTab === 'empresas' ? ' is-active' : ''}`}
            onClick={() => setPlanesTab('empresas')}
          >
            Empresas
          </button>
          <button
            type="button"
            className={`planes-tabs__btn${planesTab === 'centros' ? ' is-active' : ''}`}
            onClick={() => setPlanesTab('centros')}
          >
            Centros Educativos
          </button>
        </div>

        {planesTab === 'empresas' && (
          <div className="planes-grid">
            {planesEmpresa.map(([id, data], i) => (
              <div key={id} className={`planes-card${id === 'growth' ? ' planes-card--destacado' : ''} reveal${i > 0 ? ` reveal--delay-${i}` : ''}`}>
                {id === 'growth' && <span className="badge text-bg-primary planes-card__badge">Más popular</span>}
                <div className="planes-card__header">
                  <h2 className="planes-card__nombre">{data.nombre}</h2>
                  <p className="planes-card__precio">{data.precio}</p>
                </div>
                <ul className="planes-card__features">
                  {FEATURES_EMPRESA[id].map((f) => (
                    <li key={f} className="planes-card__feature"><span aria-hidden="true">✓</span> {f}</li>
                  ))}
                </ul>
                <div className="planes-card__footer">
                  <Link to="/register" className={`btn w-100 ${id === 'growth' ? 'btn-primary' : 'btn-outline-primary'}`}>
                    Empezar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {planesTab === 'centros' && (
          <div className="planes-grid">
            {planesCentro.map(([id, data], i) => (
              <div key={id} className={`planes-card${id === 'plus' ? ' planes-card--destacado' : ''} reveal${i > 0 ? ` reveal--delay-${i}` : ''}`}>
                {id === 'plus' && <span className="badge text-bg-primary planes-card__badge">Más popular</span>}
                <div className="planes-card__header">
                  <h2 className="planes-card__nombre">{data.nombre}</h2>
                  <p className="planes-card__precio">{data.precio}</p>
                </div>
                <ul className="planes-card__features">
                  {FEATURES_CENTRO[id].map((f) => (
                    <li key={f} className="planes-card__feature"><span aria-hidden="true">✓</span> {f}</li>
                  ))}
                </ul>
                <div className="planes-card__footer">
                  <Link to="/register" className={`btn w-100 ${id === 'plus' ? 'btn-primary' : 'btn-outline-primary'}`}>
                    Empezar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="landing-stats">
        <div className="row g-3 justify-content-center">
          <div className="col-6 col-md-3 reveal">
            <div className="landing-stat-card">
              <p className="landing-stat-card__number">{stats.centros}</p>
              <p className="landing-stat-card__label">Centros<br />educativos</p>
            </div>
          </div>
          <div className="col-6 col-md-3 reveal reveal--delay-1">
            <div className="landing-stat-card">
              <p className="landing-stat-card__number">{stats.empresas}</p>
              <p className="landing-stat-card__label">Empresas<br />colaboradoras</p>
            </div>
          </div>
          <div className="col-6 col-md-3 reveal reveal--delay-2">
            <div className="landing-stat-card">
              <p className="landing-stat-card__number">{stats.alumnos}</p>
              <p className="landing-stat-card__label">Alumnos<br />registrados</p>
            </div>
          </div>
          <div className="col-6 col-md-3 reveal reveal--delay-3">
            <div className="landing-stat-card">
              <p className="landing-stat-card__number">{stats.vacantes_abiertas}</p>
              <p className="landing-stat-card__label">Vacantes<br />abiertas</p>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-como-funciona">
        <h2 className="reveal">¿Cómo funciona?</h2>
        <div className="row g-4">
          <div className="col-md-4 reveal">
            <div className="landing-rol-card">
              <h3>Centro Educativo</h3>
              <p>Gestiona convenios con empresas, haz seguimiento de tus alumnos en prácticas y consulta estadísticas en tiempo real.</p>
            </div>
          </div>
          <div className="col-md-4 reveal reveal--delay-1">
            <div className="landing-rol-card">
              <h3>Empresa</h3>
              <p>Publica vacantes de prácticas, recibe candidaturas filtradas por competencias y evalúa a los alumnos al finalizar.</p>
            </div>
          </div>
          <div className="col-md-4 reveal reveal--delay-2">
            <div className="landing-rol-card">
              <h3>Alumno</h3>
              <p>Encuentra prácticas acordes a tu ciclo, aplica con un clic y lleva un diario digital de tu experiencia.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="reveal">
        <LandingCarousel />
      </div>

      <footer className="landing-footer reveal">
        <Link to="/explorador">Explorar vacantes sin registrarse</Link>
        <span>·</span>
        <Link to="/login">Iniciar sesión</Link>
      </footer>
    </div>
  )
}

export default LandingPage
