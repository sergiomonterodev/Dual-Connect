import { useState } from 'react'
import CentroSidebar from '../../sidebar/CentroSidebar'
import CentroTopbar from './CentroTopbar'
import CentroDashboardStats from './CentroDashboardStats'
import CentroRecentStudentsPanel from './CentroRecentStudentsPanel'
import CentroConveniosPanel from './CentroConveniosPanel'
import CentroSeguimientoPanel from './CentroSeguimientoPanel'
import CentroPerfilPanel from './CentroPerfilPanel'
import CentroGraficaPanel from './CentroGraficaPanel'

function CentroDashboard({ userName, greeting, loading, error, resumen, perfil, alumnos, convenios, seguimiento, empresasDisponibles, planInfo, onLoadEmpresasDisponibles, onCreateConvenio, onDeleteConvenio, onGetAlumnoDiario, onUpdatePerfil, onLogout }) {
  const [activeTab, setActiveTab] = useState('alumnos')
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)

  return (
    <div className="dashboard-page dashboard-page--centro">
      <CentroSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        alumnosCount={resumen?.alumnos_totales ?? alumnos.length}
      />

      <div className="empresa-shell role-shell role-shell--centro">
        <CentroTopbar
          userName={userName}
          perfil={perfil}
          greeting={greeting}
          onLogout={onLogout}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          plan={planInfo?.plan}
        />

        <main className="empresa-dashboard role-dashboard role-dashboard--centro">
          <section className="empresa-dashboard__hero role-hero role-hero--centro">
            <div>
              <h1>Hola, {userName}</h1>
              <p>{greeting}. Gestiona el seguimiento de tus alumnos.</p>
            </div>
          </section>

          {error && <p className="alert alert-danger py-2 mb-2">{error}</p>}

          <CentroDashboardStats resumen={resumen} />

          <div className="empresa-dashboard__grid role-grid role-grid--centro">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
              {activeTab === 'alumnos' && (
                <CentroRecentStudentsPanel
                  loading={loading}
                  alumnos={alumnos}
                  onGetAlumnoDiario={onGetAlumnoDiario}
                />
              )}

              {activeTab === 'convenios' && (
                <CentroConveniosPanel
                  loading={loading}
                  convenios={convenios}
                  empresasDisponibles={empresasDisponibles}
                  onLoadEmpresasDisponibles={onLoadEmpresasDisponibles}
                  onCreateConvenio={onCreateConvenio}
                  onDeleteConvenio={onDeleteConvenio}
                  planInfo={planInfo}
                />
              )}

              {activeTab === 'seguimiento' && (
                <CentroSeguimientoPanel loading={loading} alumnos={seguimiento} planInfo={planInfo} />
              )}

              {activeTab === 'graficas' && (
                <CentroGraficaPanel alumnos={seguimiento} planInfo={planInfo} />
              )}
            </div>
          </div>

          {isProfileModalOpen && (
            <div className="empresa-modal-backdrop" onClick={() => setIsProfileModalOpen(false)}>
              <div className="empresa-modal" onClick={(event) => event.stopPropagation()}>
                <div className="empresa-modal__header">
                  <h2>Perfil de Centro</h2>
                  <button
                    type="button"
                    className="empresa-modal__close"
                    onClick={() => setIsProfileModalOpen(false)}
                    aria-label="Cerrar"
                  >
                    ×
                  </button>
                </div>

                <CentroPerfilPanel perfil={perfil} onUpdatePerfil={onUpdatePerfil} />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default CentroDashboard
