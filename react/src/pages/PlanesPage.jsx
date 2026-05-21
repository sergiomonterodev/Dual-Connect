import { useState } from 'react'
import { Link } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader'
import { getPlan, setPlan } from '../services/plan'

const PLANES = [
  {
    id: 'gratuito',
    nombre: 'Gratuito',
    precio: '0 €/mes',
    destacado: false,
    features: [
      { texto: '2 vacantes activas', incluido: true },
      { texto: 'Estadísticas avanzadas', incluido: false },
      { texto: 'Candidatos recomendados', incluido: false },
      { texto: 'Soporte por email', incluido: false },
      { texto: 'Soporte prioritario 24/7', incluido: false },
    ],
  },
  {
    id: 'profesional',
    nombre: 'Profesional',
    precio: '9,99 €/mes',
    destacado: false,
    features: [
      { texto: '10 vacantes activas', incluido: true },
      { texto: 'Estadísticas avanzadas', incluido: true },
      { texto: 'Candidatos recomendados', incluido: true },
      { texto: 'Soporte por email', incluido: true },
      { texto: 'Soporte prioritario 24/7', incluido: false },
    ],
  },
  {
    id: 'premium',
    nombre: 'Premium',
    precio: '24,99 €/mes',
    destacado: true,
    features: [
      { texto: 'Vacantes ilimitadas', incluido: true },
      { texto: 'Estadísticas avanzadas', incluido: true },
      { texto: 'Candidatos recomendados', incluido: true },
      { texto: 'Soporte por email', incluido: true },
      { texto: 'Soporte prioritario 24/7', incluido: true },
    ],
  },
]

function PlanesPage() {
  const [planActual, setPlanActual] = useState(getPlan())
  const [activado, setActivado] = useState(null)

  const handleSelectPlan = (planId) => {
    setPlan(planId)
    setPlanActual(planId)
    setActivado(planId)
    setTimeout(() => setActivado(null), 3000)
  }

  return (
    <div className="planes-page">
      <BrandHeader />

      <main className="planes-main">
        <div className="planes-hero">
          <h1>Planes para empresas</h1>
          <p>Elige el plan que mejor se adapte a tu empresa y conecta con el talento de FP Dual.</p>
        </div>

        {activado && (
          <div className="alert alert-success planes-alert" role="alert">
            Plan activado correctamente.
          </div>
        )}

        <div className="planes-grid">
          {PLANES.map((plan) => (
            <div
              key={plan.id}
              className={`planes-card${plan.destacado ? ' planes-card--destacado' : ''}`}
            >
              {plan.destacado && (
                <span className="badge text-bg-primary planes-card__badge">Más popular</span>
              )}
              <div className="planes-card__header">
                <h2 className="planes-card__nombre">
                  {plan.id === 'premium' && <span style={{ marginRight: '6px' }}>👑</span>}
                  {plan.nombre}
                </h2>
                <p className="planes-card__precio">{plan.precio}</p>
              </div>
              <ul className="planes-card__features">
                {plan.features.map((f) => (
                  <li key={f.texto} className={`planes-card__feature${f.incluido ? '' : ' planes-card__feature--no'}`}>
                    <span aria-hidden="true">{f.incluido ? '✓' : '✗'}</span>
                    {f.texto}
                  </li>
                ))}
              </ul>
              <div className="planes-card__footer">
                {planActual === plan.id ? (
                  <button type="button" className="btn btn-outline-secondary w-100" disabled>
                    Plan actual
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`btn w-100 ${plan.destacado ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => handleSelectPlan(plan.id)}
                  >
                    Seleccionar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer className="landing-footer">
        <Link to="/">Inicio</Link>
        <span>·</span>
        <Link to="/login">Volver al login</Link>
      </footer>
    </div>
  )
}

export default PlanesPage
