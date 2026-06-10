import { useRef, useState } from 'react'
import AlumnoSidebar from '../../sidebar/AlumnoSidebar'
import AlumnoTopbar from './AlumnoTopbar'
import AlumnoPerfilPanel from './AlumnoPerfilPanel'
import AlumnoCandidaturasPanel from './AlumnoCandidaturasPanel'
import AlumnoVacantesPanel from './AlumnoVacantesPanel'
import AlumnoDescubrirMapaPanel from './AlumnoDescubrirMapaPanel'
import AlumnoDiarioPanel from './AlumnoDiarioPanel'
import AlumnoNotificacionesPanel from './AlumnoNotificacionesPanel'
import AlumnoGuardadasPanel from './AlumnoGuardadasPanel'
import AlumnoConfiguracionCuentaPanel from './AlumnoConfiguracionCuentaPanel'
import AlumnoAyudaSoportePanel from './AlumnoAyudaSoportePanel'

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

function AlumnoDashboard({ userName, greeting, loading, error, perfil, candidaturas, vacantes, vacantesGuardadas, entradas, notificacionesNoLeidas, onLogout, onApplyToVacancy, applyingVacancyId, onToggleGuardar, onUpdatePerfil, onFotoUpdated, onUploadCv, onRemoveCv, onCrearEntrada, onUpdateEntrada, onDeleteEntrada, onMarcarLeidas }) {
  const [expandedVacancyId, setExpandedVacancyId] = useState(null)
  const [activeTab, setActiveTab] = useState('descubrir')
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false)
  const profilePanelRef = useRef(null)

  const toggleVacancyDetails = (vacancyId) => {
    setExpandedVacancyId((current) => (current === vacancyId ? null : vacancyId))
  }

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
    <div className="dashboard-page dashboard-page--alumno">
      <AlumnoSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        candidaturasCount={candidaturas.length}
        notificacionesCount={notificacionesNoLeidas}
      />

      <div className="empresa-shell role-shell role-shell--alumno">
        <AlumnoTopbar
          userName={userName}
          perfil={perfil}
          greeting={greeting}
          onLogout={onLogout}
          onOpenProfile={() => setIsProfileModalOpen(true)}
        />

        <main className="empresa-dashboard role-dashboard role-dashboard--alumno">

          {error && <p className="alert alert-danger py-2 mb-2">{error}</p>}

          <div className="empresa-dashboard__grid role-grid role-grid--alumno">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
              {activeTab === 'candidaturas' && (
                <AlumnoCandidaturasPanel
                  loading={loading}
                  candidaturas={candidaturas}
                  expandedVacancyId={expandedVacancyId}
                  toggleVacancyDetails={toggleVacancyDetails}
                  applyingVacancyId={applyingVacancyId}
                  onApplyToVacancy={onApplyToVacancy}
                  onToggleGuardar={onToggleGuardar}
                  formatDate={formatDate}
                  yesNo={yesNo}
                />
              )}

              {activeTab === 'inicio' && (
                <AlumnoVacantesPanel
                  loading={loading}
                  vacantes={vacantes}
                  expandedVacancyId={expandedVacancyId}
                  toggleVacancyDetails={toggleVacancyDetails}
                  applyingVacancyId={applyingVacancyId}
                  onApplyToVacancy={onApplyToVacancy}
                  onToggleGuardar={onToggleGuardar}
                  formatDate={formatDate}
                  yesNo={yesNo}
                />
              )}

              {activeTab === 'descubrir' && (
                <AlumnoDescubrirMapaPanel
                  loading={loading}
                  vacantes={vacantes}
                />
              )}

              {activeTab === 'guardadas' && (
                <AlumnoGuardadasPanel
                  loading={loading}
                  vacantes={vacantesGuardadas}
                  expandedVacancyId={expandedVacancyId}
                  toggleVacancyDetails={toggleVacancyDetails}
                  applyingVacancyId={applyingVacancyId}
                  onApplyToVacancy={onApplyToVacancy}
                  formatDate={formatDate}
                  onToggleGuardar={onToggleGuardar}
                  yesNo={yesNo}
                />
              )}

              {activeTab === 'diario' && (
                <AlumnoDiarioPanel
                  loading={loading}
                  entradas={entradas}
                  onCrearEntrada={onCrearEntrada}
                  onUpdateEntrada={onUpdateEntrada}
                  onDeleteEntrada={onDeleteEntrada}
                  formatDate={formatDate}
                />
              )}

              {activeTab === 'notificaciones' && (
                <AlumnoNotificacionesPanel onMarcarLeidas={onMarcarLeidas} />
              )}

              {activeTab === 'configuracion-cuenta' && (
                <AlumnoConfiguracionCuentaPanel
                  onOpenProfile={() => setIsProfileModalOpen(true)}
                  onLogout={onLogout}
                />
              )}

              {activeTab === 'ayuda-soporte' && (
                <AlumnoAyudaSoportePanel />
              )}
            </div>
          </div>

          {isProfileModalOpen && (
            <div className="empresa-modal-backdrop" onClick={attemptCloseProfileModal}>
              <div className="empresa-modal" onClick={(event) => event.stopPropagation()}>
                <div className="empresa-modal__header">
                  <h2>Tu Perfil</h2>
                  <button
                    type="button"
                    className="empresa-modal__close alumno-profile-modal__close"
                    onClick={attemptCloseProfileModal}
                    aria-label="Cerrar"
                  >
                    &times;
                  </button>
                </div>

                <AlumnoPerfilPanel
                  ref={profilePanelRef}
                  perfil={perfil}
                  onUpdatePerfil={onUpdatePerfil}
                  onFotoUpdated={onFotoUpdated}
                  onUploadCv={onUploadCv}
                  onRemoveCv={onRemoveCv}
                />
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

export default AlumnoDashboard
