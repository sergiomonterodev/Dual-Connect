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

          <div className="empresa-dashboard__grid role-grid role-grid--alumno">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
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
            </div>

            <div className="empresa-dashboard__column empresa-dashboard__column--side">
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
                        <div>
                          <h3>{vacante.titulo}</h3>
                          <p>{vacante.empresa} · {vacante.sector_empresa} · {vacante.municipio}</p>
                          <p>{vacante.descripcion}</p>
                          <p>{vacante.ciclo} · {vacante.num_plazas} plaza{vacante.num_plazas !== 1 ? 's' : ''} · Publicada el {formatDate(vacante.fecha_publicacion)}</p>
                          <p>Curso objetivo: {vacante.curso_objetivo} · Modalidad: {vacante.modalidad}</p>
                          <p>Detalle modalidad: {vacante.modalidad_detalle || 'No especificado'}</p>
                          {vacante.dias_presenciales && <p>Dias presenciales: {vacante.dias_presenciales}</p>}
                          <p>Lugar de practicas: {vacante.lugar_practicas || '-'}</p>
                          <p>Remoto desde municipio del alumno: {yesNo(vacante.permite_remoto_municipio)}</p>
                          <p>Centros colaboradores: {vacante.centros_colaboradores || 'No especificado'}</p>
                          <p>Modulos relacionados: {vacante.modulos_relacionados || 'No especificado'}</p>
                          <p>Competencias: {vacante.competencias || 'No especificado'}</p>
                          <p>Tareas principales: {vacante.tareas_principales || 'No especificado'}</p>
                          <p>Herramientas: {vacante.herramientas || 'No especificado'}</p>
                          <p>Objetivos formativos: {vacante.objetivos_formativos || 'No especificado'}</p>
                          <p>Requisitos tecnicos: {vacante.requisitos_tecnicos || 'No especificado'}</p>
                          <p>Requisitos personales: {vacante.requisitos_personales || 'No especificado'}</p>
                          <p>Requisitos adicionales: {vacante.requisitos_adicionales || 'No especificado'}</p>
                        </div>
                        <div className="role-list-item__actions">
                          <span className="role-pill role-pill--blue">{vacante.estado}</span>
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
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AlumnoDashboard