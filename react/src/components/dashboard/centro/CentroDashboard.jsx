import { useState } from 'react'
import CentroSidebar from '../../sidebar/CentroSidebar'
import CentroTopbar from './CentroTopbar'
import CentroDashboardStats from './CentroDashboardStats'
import CentroDashboardTabs from './CentroDashboardTabs'
import CentroRecentStudentsPanel from './CentroRecentStudentsPanel'
import CentroConveniosPanel from './CentroConveniosPanel'
import CentroSeguimientoPanel from './CentroSeguimientoPanel'

function CentroDashboard({ userName, greeting, loading, error, resumen, alumnos, convenios, seguimiento, empresasDisponibles, onLoadEmpresasDisponibles, onCreateConvenio, onDeleteConvenio, onLogout }) {
  const [activeTab, setActiveTab] = useState('alumnos')

  return (
    <div className="dashboard-page dashboard-page--centro">
      <CentroSidebar alumnosCount={resumen?.alumnos_totales ?? alumnos.length} onLogout={onLogout} />

      <div className="empresa-shell role-shell role-shell--centro">
        <CentroTopbar userName={userName} greeting={greeting} onLogout={onLogout} />

        <main className="empresa-dashboard role-dashboard role-dashboard--centro">
          <section className="empresa-dashboard__hero role-hero role-hero--centro">
            <div>
              <h1>Hola, {userName}</h1>
              <p>{greeting}. Gestiona el seguimiento de tus alumnos.</p>
            </div>
          </section>

          {error && <p className="error-box">{error}</p>}

          <CentroDashboardStats resumen={resumen} />

          <CentroDashboardTabs activeTab={activeTab} onChange={setActiveTab} />

          <div className="empresa-dashboard__grid role-grid role-grid--centro">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
              {activeTab === 'alumnos' && (
                <CentroRecentStudentsPanel loading={loading} alumnos={alumnos} />
              )}

              {activeTab === 'convenios' && (
                <CentroConveniosPanel
                  loading={loading}
                  convenios={convenios}
                  empresasDisponibles={empresasDisponibles}
                  onLoadEmpresasDisponibles={onLoadEmpresasDisponibles}
                  onCreateConvenio={onCreateConvenio}
                  onDeleteConvenio={onDeleteConvenio}
                />
              )}

              {activeTab === 'seguimiento' && (
                <CentroSeguimientoPanel loading={loading} alumnos={seguimiento} />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default CentroDashboard
