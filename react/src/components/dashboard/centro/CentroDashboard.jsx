import { useRef, useState } from 'react'
import CentroSidebar from '../../sidebar/CentroSidebar'
import CentroTopbar from './CentroTopbar'
import CentroInicioPanel from './CentroInicioPanel'
import CentroRecentStudentsPanel from './CentroRecentStudentsPanel'
import CentroConveniosPanel from './CentroConveniosPanel'
import CentroSeguimientoPanel from './CentroSeguimientoPanel'
import CentroPerfilPanel from './CentroPerfilPanel'

function CentroDashboard({ userName, greeting, loading, error, resumen, perfil, alumnos, convenios, seguimiento, empresasDisponibles, planInfo, onLoadEmpresasDisponibles, onCreateConvenio, onDeleteConvenio, onGetAlumnoDiario, onUpdatePerfil, onLogout }) {
  const [activeTab, setActiveTab] = useState('inicio')
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false)
  const profilePanelRef = useRef(null)

  const attemptCloseProfileModal = () => {
    if (profilePanelRef.current?.isSaving?.()) {
      return
    }

    if (profilePanelRef.current?.hasUnsavedChanges?.()) {
      setIsCloseConfirmOpen(true)
      return
    }

    setIsCloseConfirmOpen(false)
    setIsProfileModalOpen(false)
  }

  const handleDiscardChangesAndClose = () => {
    setIsCloseConfirmOpen(false)
    setIsProfileModalOpen(false)
  }

  const handleSaveChangesAndClose = async () => {
    if (profilePanelRef.current?.isSaving?.()) {
      return
    }

    const saved = await profilePanelRef.current?.saveChanges?.()
    if (saved) {
      setIsCloseConfirmOpen(false)
      setIsProfileModalOpen(false)
    }
  }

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
          {error && <p className="alert alert-danger py-2 mb-2">{error}</p>}

          <div className="empresa-dashboard__grid role-grid role-grid--centro">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
              {activeTab === 'inicio' && (
                <CentroInicioPanel
                  resumen={resumen}
                  seguimiento={seguimiento}
                  alumnos={alumnos}
                  planInfo={planInfo}
                  onGoToAlumnos={() => setActiveTab('alumnos')}
                  onGoToSeguimiento={() => setActiveTab('seguimiento')}
                />
              )}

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
            </div>
          </div>

          {isProfileModalOpen && (
            <div className="empresa-modal-backdrop" onClick={attemptCloseProfileModal}>
              <div className="empresa-modal" onClick={(event) => event.stopPropagation()}>
                <div className="empresa-modal__header">
                  <h2>Perfil de Centro</h2>
                  <button
                    type="button"
                    className="empresa-modal__close"
                    onClick={attemptCloseProfileModal}
                    aria-label="Cerrar"
                  >
                    ×
                  </button>
                </div>

                <CentroPerfilPanel ref={profilePanelRef} perfil={perfil} onUpdatePerfil={onUpdatePerfil} />
              </div>

              {isCloseConfirmOpen && (
                <div className="alumno-profile-close-confirm-backdrop" onClick={(event) => event.stopPropagation()}>
                  <div className="empresa-modal alumno-profile-close-confirm" onClick={(event) => event.stopPropagation()}>
                    <div className="empresa-modal__header">
                      <h2>Cambios sin guardar</h2>
                    </div>
                    <p className="alumno-profile-close-confirm__text">
                      Tienes cambios pendientes en tu perfil. ¿Quieres descartarlos o guardarlos antes de salir?
                    </p>
                    <div className="empresa-modal__actions">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={handleDiscardChangesAndClose}
                      >
                        Descartar cambios
                      </button>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={handleSaveChangesAndClose}
                      >
                        Guardar cambios
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default CentroDashboard
