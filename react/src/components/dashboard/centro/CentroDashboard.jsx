import CentroSidebar from '../../sidebar/CentroSidebar'
import CentroTopbar from './CentroTopbar'
import CentroDashboardStats from './CentroDashboardStats'
import CentroRecentStudentsPanel from './CentroRecentStudentsPanel'

function CentroDashboard({ userName, greeting, loading, error, resumen, alumnos, onLogout }) {
  return (
    <div className="dashboard-page dashboard-page--centro">
      <CentroSidebar alumnosCount={resumen?.alumnos_totales ?? alumnos.length} onLogout={onLogout} />

      <div className="empresa-shell role-shell role-shell--centro">
        <CentroTopbar />

        <main className="empresa-dashboard role-dashboard role-dashboard--centro">
          <section className="empresa-dashboard__hero role-hero role-hero--centro">
            <div>
              <h1>Hola, {userName}</h1>
              <p>{greeting}. Gestiona el seguimiento de tus alumnos.</p>
            </div>
          </section>

          {error && <p className="error-box">{error}</p>}

          <CentroDashboardStats resumen={resumen} />

          <CentroRecentStudentsPanel loading={loading} alumnos={alumnos} />
        </main>
      </div>
    </div>
  )
}

export default CentroDashboard