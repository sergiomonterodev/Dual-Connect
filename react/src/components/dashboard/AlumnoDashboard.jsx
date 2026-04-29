import { useState } from 'react'
import AlumnoSidebar from '../AlumnoSidebar'

function formatDate(dateString) {
  if (!dateString) {
    return 'Fecha pendiente'
  }

  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

function yesNo(value) {
  return value ? 'Si' : 'No'
}

function AlumnoDashboard({ userName, greeting, loading, error, perfil, candidaturas, vacantes, onLogout, onApplyToVacancy, applyingVacancyId }) {
  const [expandedVacancyId, setExpandedVacancyId] = useState(null)
  const [activeTab, setActiveTab] = useState('perfil')

  const toggleVacancyDetails = (vacancyId) => {
    setExpandedVacancyId((current) => (current === vacancyId ? null : vacancyId))
  }

  return (
    <div className="dashboard-page dashboard-page--alumno">
      <AlumnoSidebar candidaturasCount={candidaturas.length} onLogout={onLogout} />

      <div className="empresa-shell role-shell role-shell--alumno">
        <header className="empresa-topbar role-topbar role-topbar--alumno">
          <div className="empresa-search">
            <span aria-hidden="true">⌕</span>
            <input type="text" placeholder="Buscar vacantes o empresas" aria-label="Buscar" />
            <span aria-hidden="true">▾</span>
          </div>

          <div className="empresa-topbar__actions">
            <button type="button" className="empresa-topbar__icon" aria-label="Busqueda">⌕</button>
            <button type="button" className="empresa-topbar__icon" aria-label="Panel">▣</button>
            <button type="button" className="empresa-topbar__icon empresa-topbar__icon--badge" aria-label="Alertas">2</button>
            <div className="empresa-avatar empresa-avatar--topbar">AL</div>
          </div>
        </header>

        <main className="empresa-dashboard role-dashboard role-dashboard--alumno">
          <section className="empresa-dashboard__hero role-hero role-hero--alumno">
            <div>
              <h1>Hola, {userName}</h1>
              <p>{greeting}. Sigue avanzando en tus candidaturas.</p>
            </div>
          </section>

          {error && <p className="error-box">{error}</p>}

          <section className="role-tabs" aria-label="Secciones del dashboard de alumno">
            <button
              type="button"
              className={`role-tab ${activeTab === 'perfil' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('perfil')}
            >
              Tu Perfil
            </button>
            <button
              type="button"
              className={`role-tab ${activeTab === 'vacantes' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('vacantes')}
            >
              Vacantes Sugeridas
            </button>
            <button
              type="button"
              className={`role-tab ${activeTab === 'candidaturas' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('candidaturas')}
            >
              Mis Candidaturas
            </button>
          </section>

          <div className="empresa-dashboard__grid role-grid role-grid--alumno">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
              {activeTab === 'perfil' && (
                <section className="role-panel">
                  <div className="role-panel__header">
                    <h2>Tu Perfil</h2>
                  </div>

                  <div className="role-profile-grid">
                    <article className="role-profile-item"><span>Centro</span><strong>{perfil?.centro || '-'}</strong></article>
                    <article className="role-profile-item"><span>Ciclo</span><strong>{perfil?.ciclo || '-'}</strong></article>
                    <article className="role-profile-item"><span>Curso</span><strong>{perfil?.curso || '-'}</strong></article>
                    <article className="role-profile-item"><span>Disponibilidad</span><strong>{perfil?.disponibilidad || '-'}</strong></article>
                  </div>
                </section>
              )}

              {activeTab === 'candidaturas' && (
                <section className="role-panel">
                  <div className="role-panel__header">
                    <h2>Mis Candidaturas</h2>
                  </div>

                  {loading ? (
                    <p className="empresa-empty-state">Cargando candidaturas...</p>
                  ) : candidaturas.length === 0 ? (
                    <p className="empresa-empty-state">Aún no has enviado candidaturas.</p>
                  ) : (
                    <div className="role-list">
                      {candidaturas.map((candidatura) => (
                        <article className="role-list-item" key={candidatura.id}>
                          <div>
                            <h3>{candidatura.vacante}</h3>
                            <p>{candidatura.empresa} · {candidatura.municipio} · {candidatura.modalidad}</p>
                            <p>Solicitada el {formatDate(candidatura.fecha_solicitud)}</p>
                          </div>
                          <span className="role-pill">{candidatura.estado}</span>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>

            <div className="empresa-dashboard__column empresa-dashboard__column--side">
              {activeTab === 'vacantes' && (
                <section className="role-panel role-panel--compact">
                  <div className="role-panel__header">
                    <h2>Vacantes Sugeridas</h2>
                  </div>

                  {loading ? (
                    <p className="empresa-empty-state">Cargando vacantes...</p>
                  ) : vacantes.length === 0 ? (
                    <p className="empresa-empty-state">No hay vacantes sugeridas por ahora.</p>
                  ) : (
                    <div className="role-list">
                      {vacantes.map((vacante) => (
                        <article className="role-list-item" key={vacante.id}>
                          <div className="role-vacancy-card__content">
                            <h3>{vacante.titulo}</h3>
                            <p>{vacante.empresa} · {vacante.sector_empresa} · {vacante.municipio}</p>
                            <p>{vacante.ciclo} · {vacante.curso_objetivo} · {vacante.num_plazas} plaza{vacante.num_plazas !== 1 ? 's' : ''}</p>
                            <p>Publicada el {formatDate(vacante.fecha_publicacion)} · Modalidad: {vacante.modalidad}</p>

                            {expandedVacancyId === vacante.id && (
                              <div className="role-vacancy-details">
                                <p><strong>Descripcion:</strong> {vacante.descripcion}</p>
                                <p><strong>Centros colaboradores:</strong> {vacante.centros_colaboradores || 'No especificado'}</p>
                                <p><strong>Modulos relacionados:</strong> {vacante.modulos_relacionados || 'No especificado'}</p>
                                <p><strong>Competencias:</strong> {vacante.competencias || 'No especificado'}</p>
                                <p><strong>Tareas principales:</strong> {vacante.tareas_principales || 'No especificado'}</p>
                                <p><strong>Herramientas:</strong> {vacante.herramientas || 'No especificado'}</p>
                                <p><strong>Objetivos formativos:</strong> {vacante.objetivos_formativos || 'No especificado'}</p>
                                <p><strong>Requisitos tecnicos:</strong> {vacante.requisitos_tecnicos || 'No especificado'}</p>
                                <p><strong>Requisitos personales:</strong> {vacante.requisitos_personales || 'No especificado'}</p>
                                <p><strong>Requisitos adicionales:</strong> {vacante.requisitos_adicionales || 'No especificado'}</p>
                                <p><strong>Detalle modalidad:</strong> {vacante.modalidad_detalle || 'No especificado'}</p>
                                {vacante.dias_presenciales && <p><strong>Dias presenciales:</strong> {vacante.dias_presenciales}</p>}
                                <p><strong>Lugar de practicas:</strong> {vacante.lugar_practicas || '-'}</p>
                                <p><strong>Remoto desde municipio del alumno:</strong> {yesNo(vacante.permite_remoto_municipio)}</p>
                              </div>
                            )}
                          </div>
                          <div className="role-list-item__actions">
                            <span className="role-pill role-pill--blue">{vacante.estado}</span>
                            <button
                              type="button"
                              className="empresa-secondary-link role-details-toggle"
                              onClick={() => toggleVacancyDetails(vacante.id)}
                            >
                              {expandedVacancyId === vacante.id ? 'Ocultar detalles' : 'Ver detalles'}
                            </button>
                            <button
                              type="button"
                              className={`empresa-cta ${vacante.aplicada ? 'empresa-cta--green' : 'empresa-cta--blue'}`}
                              onClick={() => onApplyToVacancy(vacante.id)}
                              disabled={vacante.aplicada || applyingVacancyId === vacante.id}
                            >
                              {vacante.aplicada
                                ? 'Inscrito'
                                : applyingVacancyId === vacante.id
                                  ? 'Enviando...'
                                  : 'Inscribirme'}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AlumnoDashboard