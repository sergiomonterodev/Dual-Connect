import CentroSidebar from '../CentroSidebar'

function CentroDashboard({ userName, greeting, loading, error, resumen, alumnos, onLogout }) {
  return (
    <div className="dashboard-page dashboard-page--centro">
      <CentroSidebar alumnosCount={resumen?.alumnos_totales ?? alumnos.length} onLogout={onLogout} />

      <div className="empresa-shell role-shell role-shell--centro">
        <header className="empresa-topbar role-topbar role-topbar--centro">
          <div className="empresa-search">
            <span aria-hidden="true">⌕</span>
            <input type="text" placeholder="Buscar alumnos o ciclos" aria-label="Buscar" />
            <span aria-hidden="true">▾</span>
          </div>

          <div className="empresa-topbar__actions">
            <button type="button" className="empresa-topbar__icon" aria-label="Busqueda">⌕</button>
            <button type="button" className="empresa-topbar__icon" aria-label="Panel">▣</button>
            <button type="button" className="empresa-topbar__icon empresa-topbar__icon--badge" aria-label="Alertas">4</button>
            <div className="empresa-avatar empresa-avatar--topbar">CE</div>
          </div>
        </header>

        <main className="empresa-dashboard role-dashboard role-dashboard--centro">
          <section className="empresa-dashboard__hero role-hero role-hero--centro">
            <div>
              <h1>Hola, {userName}</h1>
              <p>{greeting}. Gestiona el seguimiento de tus alumnos.</p>
            </div>
          </section>

          {error && <p className="error-box">{error}</p>}

          <div className="role-kpis">
            <article className="role-kpi-card">
              <h2>Centro</h2>
              <p>{resumen?.nombre || '-'}</p>
              <span>{resumen?.codigo || '-'}</span>
            </article>
            <article className="role-kpi-card">
              <h2>Alumnos Totales</h2>
              <p>{resumen?.alumnos_totales ?? 0}</p>
              <span>{resumen?.municipio || '-'}</span>
            </article>
            <article className="role-kpi-card">
              <h2>Con Candidaturas</h2>
              <p>{resumen?.alumnos_con_candidaturas ?? 0}</p>
              <span>Activos en procesos</span>
            </article>
            <article className="role-kpi-card">
              <h2>Candidaturas Totales</h2>
              <p>{resumen?.candidaturas_totales ?? 0}</p>
              <span>Histórico</span>
            </article>
          </div>

          <section className="role-panel">
            <div className="role-panel__header">
              <h2>Alumnos Recientes</h2>
            </div>

            {loading ? (
              <p className="empresa-empty-state">Cargando alumnos...</p>
            ) : alumnos.length === 0 ? (
              <p className="empresa-empty-state">No hay alumnos registrados en este centro.</p>
            ) : (
              <div className="role-table-wrap">
                <table className="role-table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Ciclo</th>
                      <th>Curso</th>
                      <th>Disponibilidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alumnos.map((alumno) => (
                      <tr key={alumno.id}>
                        <td>{alumno.nombre}</td>
                        <td>{alumno.ciclo}</td>
                        <td>{alumno.curso}</td>
                        <td>{alumno.disponibilidad}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}

export default CentroDashboard