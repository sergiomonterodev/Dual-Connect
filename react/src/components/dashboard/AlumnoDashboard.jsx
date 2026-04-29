import AlumnoSidebar from '../AlumnoSidebar'

function AlumnoDashboard({ userName, greeting, loading, error, perfil, candidaturas, vacantes, onLogout }) {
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
                          <p>{vacante.empresa} · {vacante.municipio} · {vacante.modalidad}</p>
                        </div>
                        <span className="role-pill role-pill--blue">{vacante.estado}</span>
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