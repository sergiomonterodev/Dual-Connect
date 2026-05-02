import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import dualConnectLogo from '../assets/logo-texto.jfif'

const FILTROS_VACIOS = { ciclo: '', modalidad: '', municipio: '' }

function ExploradorPage() {
  const [vacantes, setVacantes] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  const ciclosDisponibles = [...new Set(vacantes.map((v) => v.ciclo))].filter(Boolean)
  const modalidadesDisponibles = [...new Set(vacantes.map((v) => v.modalidad))].filter(Boolean)
  const municipiosDisponibles = [...new Set(vacantes.map((v) => v.municipio))].filter(Boolean)

  useEffect(() => {
    let active = true
    setLoading(true)

    const params = {}
    if (filtros.ciclo) params.ciclo = filtros.ciclo
    if (filtros.modalidad) params.modalidad = filtros.modalidad
    if (filtros.municipio) params.municipio = filtros.municipio

    api.get('/explorador/vacantes', { params })
      .then((res) => { if (active) setVacantes(res.data.vacantes) })
      .catch(() => { if (active) setVacantes([]) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [filtros])

  const handleFiltroChange = (e) => {
    const { name, value } = e.target
    setFiltros((prev) => ({ ...prev, [name]: value }))
    setExpandedId(null)
  }

  const hayFiltros = filtros.ciclo || filtros.modalidad || filtros.municipio

  return (
    <div className="explorador-page">
      <header className="login-topbar">
        <div className="brand-wrap">
          <img className="brand-logo" src={dualConnectLogo} alt="DualConnect" />
        </div>
        <nav className="explorador-nav">
          <Link to="/login" className="explorador-nav__link">Iniciar sesión</Link>
          <Link to="/register" className="explorador-nav__link explorador-nav__link--cta">Registrarse</Link>
        </nav>
      </header>

      <main className="explorador-main">
        <section className="explorador-hero">
          <h1>Explorador de Prácticas</h1>
          <p>Consulta las vacantes abiertas sin necesidad de registrarte.</p>
        </section>

        <div className="explorador-content">
          <div className="alumno-filtros">
            <div className="alumno-filtros__selects">
              <select name="ciclo" value={filtros.ciclo} onChange={handleFiltroChange}>
                <option value="">Todos los ciclos</option>
                {ciclosDisponibles.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select name="modalidad" value={filtros.modalidad} onChange={handleFiltroChange}>
                <option value="">Todas las modalidades</option>
                {modalidadesDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <select name="municipio" value={filtros.municipio} onChange={handleFiltroChange}>
                <option value="">Todos los municipios</option>
                {municipiosDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            {!loading && (
              <div className="alumno-filtros__meta">
                <span className="alumno-filtros__count">{vacantes.length} vacante{vacantes.length !== 1 ? 's' : ''} disponible{vacantes.length !== 1 ? 's' : ''}</span>
                {hayFiltros && (
                  <button type="button" className="empresa-cta empresa-cta--ghost" onClick={() => setFiltros(FILTROS_VACIOS)}>
                    Limpiar filtros
                  </button>
                )}
              </div>
            )}
          </div>

          {loading ? (
            <p className="empresa-empty-state">Cargando vacantes...</p>
          ) : vacantes.length === 0 ? (
            <p className="empresa-empty-state">No hay vacantes disponibles con esos filtros.</p>
          ) : (
            <div className="explorador-list">
              {vacantes.map((vacante) => (
                <article key={vacante.id} className="explorador-card">
                  <div className="explorador-card__body">
                    <h2>{vacante.titulo}</h2>
                    <p className="explorador-card__meta">
                      {vacante.empresa} · {vacante.sector} · {vacante.municipio}
                    </p>
                    <p className="explorador-card__meta">
                      {vacante.ciclo} · {vacante.modalidad} · {vacante.num_plazas} plaza{vacante.num_plazas !== 1 ? 's' : ''}
                    </p>
                    {expandedId === vacante.id && (
                      <p className="explorador-card__desc">{vacante.descripcion || 'Sin descripción.'}</p>
                    )}
                  </div>
                  <div className="explorador-card__actions">
                    <button
                      type="button"
                      className="empresa-secondary-link"
                      onClick={() => setExpandedId((prev) => (prev === vacante.id ? null : vacante.id))}
                    >
                      {expandedId === vacante.id ? 'Ocultar' : 'Ver descripción'}
                    </button>
                    <Link to="/login" className="empresa-cta empresa-cta--blue explorador-card__login-btn">
                      Inscribirme
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default ExploradorPage
