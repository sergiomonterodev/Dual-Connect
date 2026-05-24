import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import BrandHeader from '../components/BrandHeader'
import LandingCarousel from '../components/LandingCarousel'

function LandingPage() {
  const [stats, setStats] = useState({ centros: 0, empresas: 0, alumnos: 0, vacantes_abiertas: 0 })

  useEffect(() => {
    let active = true
    api.get('/stats')
      .then((res) => { if (active) setStats(res.data) })
      .catch(() => {})
    return () => { active = false }
  }, [])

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
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="landing-page">
      <BrandHeader />

      <section className="landing-hero">
        <h1 className="reveal">Conecta tu futuro profesional</h1>
        <p className="reveal reveal--delay-1">La plataforma que une centros educativos, empresas y alumnos de FP Dual.</p>
        <div className="landing-hero__actions reveal reveal--delay-2">
          <Link to="/register" className="btn btn-primary btn-lg">Crear cuenta gratis</Link>
          <Link to="/explorador" className="btn btn-outline-secondary btn-lg">Ver vacantes</Link>
        </div>
      </section>

      <div className="reveal">
        <LandingCarousel />
      </div>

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

      <footer className="landing-footer reveal">
        <Link to="/explorador">Explorar vacantes sin registrarse</Link>
        <span>·</span>
        <Link to="/planes">Planes y precios</Link>
        <span>·</span>
        <Link to="/login">Iniciar sesión</Link>
      </footer>
    </div>
  )
}

export default LandingPage
