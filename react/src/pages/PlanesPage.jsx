import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader'
import api from '../services/api'
import { getUser } from '../services/auth'
import { PLANES_EMPRESA, PLANES_CENTRO, getPlanEmpresa, getPlanCentro, setPlanEmpresa, setPlanCentro } from '../services/plan'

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

const BADGE_EMPRESA = { start: '⭐ Start', growth: '🚀 Growth', pro: '👑 Pro' }
const BADGE_CENTRO  = { esencial: '📋 Esencial', plus: '⚡ Plus', avanzado: '🏆 Avanzado' }

function PlanCard({ planId, planData, features, isCurrent, isPopular, onSelect, selecting }) {
  return (
    <div className={`planes-card${isPopular ? ' planes-card--destacado' : ''}`}>
      {isPopular && <span className="badge text-bg-primary planes-card__badge">Más popular</span>}
      <div className="planes-card__header">
        <h2 className="planes-card__nombre">{planData.nombre}</h2>
        <p className="planes-card__precio">{planData.precio}</p>
      </div>
      <ul className="planes-card__features">
        {features.map((f) => (
          <li key={f} className="planes-card__feature">
            <span aria-hidden="true">✓</span> {f}
          </li>
        ))}
      </ul>
      <div className="planes-card__footer">
        {isCurrent ? (
          <button type="button" className="btn btn-outline-secondary w-100" disabled>
            Plan actual
          </button>
        ) : (
          <button
            type="button"
            className={`btn w-100 ${isPopular ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => onSelect(planId)}
            disabled={selecting}
          >
            {selecting ? 'Activando...' : 'Seleccionar'}
          </button>
        )}
      </div>
    </div>
  )
}

function PlanesPage() {
  const user = getUser()
  const rol = String(user?.rol || 'empresa').toLowerCase()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const forcedScope = params.get('scope')
  const isCentroOnly = forcedScope === 'centro' || (Boolean(user) && rol === 'centro')
  const isEmpresaOnly = forcedScope === 'empresa' || (Boolean(user) && rol === 'empresa')

  const defaultTab = isCentroOnly ? 'centros' : (isEmpresaOnly ? 'empresas' : (rol === 'centro' ? 'centros' : 'empresas'))
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [planEmpresa, setPlanEmpresaState] = useState(getPlanEmpresa())
  const [planCentro, setPlanCentroState] = useState(getPlanCentro())
  const [selecting, setSelecting] = useState(false)
  const [success, setSuccess] = useState(null)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    const syncPlan = async () => {
      try {
        if (rol === 'empresa') {
          const response = await api.get('/empresa/plan')
          if (!active) return
          const serverPlan = response?.data?.plan
          if (serverPlan) {
            setPlanEmpresa(serverPlan)
            setPlanEmpresaState(serverPlan)
          }
        }

        if (rol === 'centro') {
          const response = await api.get('/centro/plan')
          if (!active) return
          const serverPlan = response?.data?.plan
          if (serverPlan) {
            setPlanCentro(serverPlan)
            setPlanCentroState(serverPlan)
          }
        }
      } catch {
        if (!active) return
        setError('No se pudo sincronizar el plan actual. Vuelve a intentarlo en unos segundos.')
      }
    }

    syncPlan()

    return () => {
      active = false
    }
  }, [rol])

  const handleSelectEmpresa = async (planId) => {
    setSuccess(null)
    setError(null)
    try {
      setSelecting(true)
      if (rol === 'empresa') {
        await api.patch('/empresa/plan', { plan: planId })
        setPlanEmpresa(planId)
        setPlanEmpresaState(planId)
        setSuccess(`Tu plan de empresa ahora es ${PLANES_EMPRESA[planId]?.nombre || planId}.`)
      } else {
        setPlanEmpresa(planId)
        setPlanEmpresaState(planId)
        setSuccess(`Plan de empresa seleccionado: ${PLANES_EMPRESA[planId]?.nombre || planId}.`)
      }
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar el plan de empresa. El cambio no se ha guardado.')
    } finally {
      setTimeout(() => setError(null), 4000)
      setTimeout(() => setSuccess(null), 3000)
      setSelecting(false)
    }
  }

  const handleSelectCentro = async (planId) => {
    setSuccess(null)
    setError(null)
    try {
      setSelecting(true)
      if (rol === 'centro') {
        await api.patch('/centro/plan', { plan: planId })
        setPlanCentro(planId)
        setPlanCentroState(planId)
        setSuccess(`Tu plan de centro ahora es ${PLANES_CENTRO[planId]?.nombre || planId}.`)
      } else {
        setPlanCentro(planId)
        setPlanCentroState(planId)
        setSuccess(`Plan de centro seleccionado: ${PLANES_CENTRO[planId]?.nombre || planId}.`)
      }
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar el plan de centro. El cambio no se ha guardado.')
    } finally {
      setTimeout(() => setError(null), 4000)
      setTimeout(() => setSuccess(null), 3000)
      setSelecting(false)
    }
  }

  return (
    <div className="planes-page">
      <BrandHeader variant="marketing" />

      <main className="planes-main">
        <div className="planes-hero">
          <h1>Planes de suscripción</h1>
          <p>Elige el plan que mejor se adapte a tu organización y conecta con el talento de FP Dual.</p>
        </div>

        {success && (
          <div className="alert alert-success planes-alert" role="alert">{success}</div>
        )}

        {error && (
          <div className="alert alert-danger planes-alert" role="alert">{error}</div>
        )}

        {!isEmpresaOnly && !isCentroOnly && (
          <div className="planes-tabs">
            <button
              type="button"
              className={`planes-tabs__btn${activeTab === 'empresas' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('empresas')}
            >
              Empresas
            </button>
            <button
              type="button"
              className={`planes-tabs__btn${activeTab === 'centros' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('centros')}
            >
              Centros Educativos
            </button>
          </div>
        )}

        {activeTab === 'empresas' && !isCentroOnly && (
          <div className="planes-grid planes-grid--empresa">
            {Object.entries(PLANES_EMPRESA).map(([id, data]) => (
              <PlanCard
                key={id}
                planId={id}
                planData={data}
                features={FEATURES_EMPRESA[id]}
                isCurrent={planEmpresa === id}
                isPopular={id === 'growth'}
                onSelect={handleSelectEmpresa}
                selecting={selecting}
              />
            ))}
          </div>
        )}

        {activeTab === 'centros' && !isEmpresaOnly && (
          <div className="planes-grid">
            {Object.entries(PLANES_CENTRO).map(([id, data]) => (
              <PlanCard
                key={id}
                planId={id}
                planData={data}
                features={FEATURES_CENTRO[id]}
                isCurrent={planCentro === id}
                isPopular={id === 'plus'}
                onSelect={handleSelectCentro}
                selecting={selecting}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="landing-footer">
        {rol === 'empresa' || rol === 'centro' || rol === 'alumno' ? (
          <button type="button" className="btn btn-link p-0" onClick={() => navigate('/dashboard')}>
            Volver al panel
          </button>
        ) : (
          <Link to="/login">Volver al login</Link>
        )}
        <span>·</span>
        <Link to="/">Inicio</Link>
      </footer>
    </div>
  )
}

export default PlanesPage
