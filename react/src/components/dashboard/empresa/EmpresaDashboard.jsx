import { useEffect, useRef, useState } from 'react'
import api from '../../../services/api'
import EmpresaSidebar from '../../sidebar/EmpresaSidebar'
import EmpresaTopbar from './EmpresaTopbar'
import EmpresaActiveVacanciesPanel from './EmpresaActiveVacanciesPanel'
import EmpresaCrearVacanteSection from './EmpresaCrearVacanteSection'
import EmpresaClosedVacanciesPanel from './EmpresaClosedVacanciesPanel'
import EmpresaEditVacancyModal from './EmpresaEditVacancyModal'
import EmpresaConfirmModal from './EmpresaConfirmModal'
import EmpresaCandidatosPanel from './EmpresaCandidatosPanel'
import EmpresaPerfilPanel from './EmpresaPerfilPanel'
import EmpresaGraficaPanel from './EmpresaGraficaPanel'
import EmpresaConfiguracionCuentaPanel from './EmpresaConfiguracionCuentaPanel'
import EmpresaAyudaSoportePanel from './EmpresaAyudaSoportePanel'

function formatDate(dateString) {
  if (!dateString) {
    return '-'
  }

  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

function EmpresaDashboard({
  userName,
  greeting,
  loading,
  error: initialError,
  perfil: initialPerfil,
  vacantes: initialVacantes,
  candidatos,
  candidaturas: initialCandidaturas,
  ciclosEmpresa,
  planInfo,
  onUpdatePerfil,
  onLogout,
}) {
  const [perfil, setPerfil] = useState(initialPerfil)
  const [vacantes, setVacantes] = useState(initialVacantes)
  const [candidaturas, setCandidaturas] = useState(initialCandidaturas)
  const [error, setError] = useState(initialError)

  const [activeEmpresaTab, setActiveEmpresaTab] = useState('vacantes')
  const [expandedManagedVacancyId, setExpandedManagedVacancyId] = useState(null)
  const [expandedCandidateDetailsId, setExpandedCandidateDetailsId] = useState(null)
  const [editingVacancyId, setEditingVacancyId] = useState(null)
  const [updatingVacancy, setUpdatingVacancy] = useState(false)
  const [updatingCandidaturaId, setUpdatingCandidaturaId] = useState(null)
  const [creatingVacancy, setCreatingVacancy] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [confirmCloseId, setConfirmCloseId] = useState(null)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isProfileCloseConfirmOpen, setIsProfileCloseConfirmOpen] = useState(false)
  const profilePanelRef = useRef(null)
  const [newVacancyForm, setNewVacancyForm] = useState({
    id_ciclo: '',
    titulo: '',
    descripcion: '',
    modalidad: 'Presencial',
    municipio: '',
    num_plazas: 1,
  })
  const [editVacancyForm, setEditVacancyForm] = useState({
    id_ciclo: '',
    titulo: '',
    descripcion: '',
    modalidad: 'Presencial',
    municipio: '',
    num_plazas: 1,
  })

  useEffect(() => { setPerfil(initialPerfil) }, [initialPerfil])
  useEffect(() => { setVacantes(initialVacantes) }, [initialVacantes])
  useEffect(() => { setCandidaturas(initialCandidaturas) }, [initialCandidaturas])
  useEffect(() => { setError(initialError) }, [initialError])


  const handleApplicationStatusChange = async (candidaturaId, estado) => {
    try {
      setUpdatingCandidaturaId(candidaturaId)
      setError('')
      await api.patch(`/empresa/candidaturas/${candidaturaId}`, { estado })
      setCandidaturas((current) => current.map((application) => (
        application.id === candidaturaId
          ? { ...application, estado }
          : application
      )))
      setVacantes((current) => current.map((vacancy) => ({
        ...vacancy,
        inscritos: (vacancy.inscritos || []).map((inscrito) => (
          inscrito.id === candidaturaId
            ? { ...inscrito, estado }
            : inscrito
        )),
      })))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar la candidatura.')
    } finally {
      setUpdatingCandidaturaId(null)
    }
  }

  const toggleManagedVacancy = (vacancyId) => {
    setExpandedManagedVacancyId((current) => (current === vacancyId ? null : vacancyId))
    setExpandedCandidateDetailsId(null)
  }

  const toggleCandidateDetails = (candidaturaId) => {
    setExpandedCandidateDetailsId((current) => (current === candidaturaId ? null : candidaturaId))
  }

  const handleEvaluarAlumno = async (candidaturaId, evalData) => {
    try {
      setError('')
      const response = await api.post(`/empresa/candidaturas/${candidaturaId}/evaluacion`, evalData)
      setVacantes((current) => current.map((vacancy) => ({
        ...vacancy,
        inscritos: (vacancy.inscritos || []).map((inscrito) => (
          inscrito.id === candidaturaId
            ? { ...inscrito, evaluacion: response.data.evaluacion }
            : inscrito
        )),
      })))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo guardar la evaluación.')
      throw requestError
    }
  }

  const handleVacancyFormChange = (event) => {
    const { name, value } = event.target
    setNewVacancyForm((current) => ({
      ...current,
      [name]: name === 'num_plazas' ? Number(value) : value,
    }))
  }

  const handleCreateVacancy = async (event) => {
    event.preventDefault()

    try {
      setCreatingVacancy(true)
      setError('')
      const response = await api.post('/empresa/vacantes', newVacancyForm)
      setVacantes((current) => [response.data.vacante, ...current])
      setNewVacancyForm({
        id_ciclo: '',
        titulo: '',
        descripcion: '',
        modalidad: 'Presencial',
        municipio: '',
        num_plazas: 1,
      })
      setActiveEmpresaTab('vacantes')
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo crear la vacante.')
    } finally {
      setCreatingVacancy(false)
    }
  }

  const handleDeleteVacancy = async () => {
    try {
      setError('')
      await api.delete(`/empresa/vacantes/${confirmDeleteId}`)
      setVacantes((current) => current.filter((v) => v.id !== confirmDeleteId))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo eliminar la vacante.')
    } finally {
      setConfirmDeleteId(null)
    }
  }

  const handleCloseVacancy = async (vacancyId) => {
    try {
      setError('')
      const response = await api.patch(`/empresa/vacantes/${vacancyId}/cerrar`)
      const updatedVacancy = response?.data?.vacante

      if (!updatedVacancy) {
        return
      }

      setVacantes((current) => current.map((vacancy) => (
        vacancy.id === vacancyId ? updatedVacancy : vacancy
      )))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo cerrar la vacante.')
    }
  }

  const handleConfirmCloseVacancy = async () => {
    if (!confirmCloseId) {
      return
    }

    await handleCloseVacancy(confirmCloseId)
    setConfirmCloseId(null)
  }

  const handleStartEditVacancy = (vacancy) => {
    setError('')
    setEditingVacancyId(vacancy.id)
    setEditVacancyForm({
      id_ciclo: vacancy.id_ciclo || '',
      titulo: vacancy.titulo || '',
      descripcion: vacancy.descripcion || '',
      modalidad: vacancy.modalidad || 'Presencial',
      municipio: vacancy.municipio || '',
      num_plazas: vacancy.num_plazas || 1,
    })
  }

  const handleEditVacancyFormChange = (event) => {
    const { name, value } = event.target
    setEditVacancyForm((current) => ({
      ...current,
      [name]: name === 'num_plazas' ? Number(value) : value,
    }))
  }

  const handleUpdateVacancy = async (event) => {
    event.preventDefault()

    if (!editingVacancyId) {
      return
    }

    try {
      setUpdatingVacancy(true)
      setError('')
      const response = await api.patch(`/empresa/vacantes/${editingVacancyId}`, editVacancyForm)
      setVacantes((current) => current.map((vacancy) => (
        vacancy.id === editingVacancyId ? response.data.vacante : vacancy
      )))
      setEditingVacancyId(null)
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar la vacante.')
    } finally {
      setUpdatingVacancy(false)
    }
  }

  const handleCloseEditVacancyModal = () => {
    if (updatingVacancy) {
      return
    }

    setEditingVacancyId(null)
  }

  const attemptCloseProfileModal = () => {
    if (profilePanelRef.current?.isSaving?.()) {
      return
    }

    if (profilePanelRef.current?.hasUnsavedChanges?.()) {
      setIsProfileCloseConfirmOpen(true)
      return
    }

    setIsProfileCloseConfirmOpen(false)
    setIsProfileModalOpen(false)
  }

  const handleDiscardProfileChangesAndClose = () => {
    setIsProfileCloseConfirmOpen(false)
    setIsProfileModalOpen(false)
  }

  const handleSaveProfileChangesAndClose = async () => {
    if (profilePanelRef.current?.isSaving?.()) {
      return
    }

    const saved = await profilePanelRef.current?.saveChanges?.()
    if (saved) {
      setIsProfileCloseConfirmOpen(false)
      setIsProfileModalOpen(false)
    }
  }

  const vacantesActivas = vacantes.filter((vacancy) => !vacancy.es_cerrada)
  const vacantesCerradas = vacantes.filter((vacancy) => vacancy.es_cerrada)
  const normalizedEmpresaPlan = String(planInfo?.plan || '').trim().toLowerCase()
  const canAccessGrowthFeatures = normalizedEmpresaPlan === 'growth' || normalizedEmpresaPlan === 'pro'

  return (
    <div className="dashboard-page dashboard-page--empresa">
      <EmpresaSidebar
        activeTab={activeEmpresaTab}
        onTabChange={setActiveEmpresaTab}
        vacantesCount={vacantes.length}
        onLogout={onLogout}
      />

      <div className="empresa-shell">
        <EmpresaTopbar
          userName={userName}
          perfil={perfil}
          greeting={greeting}
          onLogout={onLogout}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          plan={planInfo?.plan}
        />

        <main className="empresa-dashboard">

          {error && <p className="alert alert-danger py-2 mb-2">{error}</p>}

          {activeEmpresaTab === 'crear-vacante' ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '24px' }}>
              <div style={{ width: '100%', maxWidth: '680px' }}>
                <EmpresaCrearVacanteSection
                  formData={newVacancyForm}
                  ciclosEmpresa={ciclosEmpresa}
                  onChange={handleVacancyFormChange}
                  onSubmit={handleCreateVacancy}
                  creatingVacancy={creatingVacancy}
                  planInfo={planInfo}
                />
              </div>
            </div>
          ) : (
          <div className="empresa-dashboard__column">
              {activeEmpresaTab === 'vacantes' && (
                <EmpresaActiveVacanciesPanel
                  loading={loading}
                  vacantes={vacantesActivas}
                  editingVacancyId={editingVacancyId}
                  onEditVacancy={handleStartEditVacancy}
                  onDeleteVacancy={(id) => setConfirmDeleteId(id)}
                  onCloseVacancy={(id) => setConfirmCloseId(id)}
                  onShowClosed={() => setActiveEmpresaTab('vacantes-cerradas')}
                  formatDate={formatDate}
                />
              )}

              {activeEmpresaTab === 'vacantes-cerradas' && (
                <EmpresaClosedVacanciesPanel
                  loading={loading}
                  vacantes={vacantesCerradas}
                  expandedManagedVacancyId={expandedManagedVacancyId}
                  expandedCandidateDetailsId={expandedCandidateDetailsId}
                  updatingCandidaturaId={updatingCandidaturaId}
                  onToggleManagedVacancy={toggleManagedVacancy}
                  onToggleCandidateDetails={toggleCandidateDetails}
                  onApplicationStatusChange={handleApplicationStatusChange}
                  onEvaluarAlumno={handleEvaluarAlumno}
                  onShowActiveVacancies={() => setActiveEmpresaTab('vacantes')}
                />
              )}

              {activeEmpresaTab === 'graficas' && (
                <EmpresaGraficaPanel
                  vacantes={vacantes}
                  canAccessGrowthFeatures={canAccessGrowthFeatures}
                />
              )}

              {activeEmpresaTab === 'candidatos' && (
                <EmpresaCandidatosPanel
                  loading={loading}
                  vacantes={vacantes}
                  expandedCandidateDetailsId={expandedCandidateDetailsId}
                  updatingCandidaturaId={updatingCandidaturaId}
                  onToggleCandidateDetails={toggleCandidateDetails}
                  onApplicationStatusChange={handleApplicationStatusChange}
                  canAccessGrowthFeatures={canAccessGrowthFeatures}
                />
              )}

              {activeEmpresaTab === 'configuracion-cuenta' && (
                <EmpresaConfiguracionCuentaPanel
                  onOpenProfile={() => setIsProfileModalOpen(true)}
                  onLogout={onLogout}
                />
              )}

              {activeEmpresaTab === 'ayuda-soporte' && (
                <EmpresaAyudaSoportePanel />
              )}

              <EmpresaEditVacancyModal
                isOpen={Boolean(editingVacancyId)}
                updatingVacancy={updatingVacancy}
                formData={editVacancyForm}
                ciclosEmpresa={ciclosEmpresa}
                onChange={handleEditVacancyFormChange}
                onSubmit={handleUpdateVacancy}
                onClose={handleCloseEditVacancyModal}
              />

              <EmpresaConfirmModal
                isOpen={Boolean(confirmDeleteId)}
                title="Eliminar vacante"
                message="¿Seguro que quieres eliminar esta vacante? Esta acción no se puede deshacer."
                confirmLabel="Eliminar"
                danger
                onConfirm={handleDeleteVacancy}
                onCancel={() => setConfirmDeleteId(null)}
              />

              <EmpresaConfirmModal
                isOpen={Boolean(confirmCloseId)}
                title="Cerrar vacante"
                message="¿Seguro que quieres cerrar esta vacante? Pasará a vacantes cerradas."
                confirmLabel="Cerrar vacante"
                onConfirm={handleConfirmCloseVacancy}
                onCancel={() => setConfirmCloseId(null)}
              />

              {isProfileModalOpen && (
                <div className="empresa-modal-backdrop" onClick={attemptCloseProfileModal}>
                  <div className="empresa-modal" onClick={(event) => event.stopPropagation()}>
                    <div className="empresa-modal__header">
                      <h2>Perfil de Empresa</h2>
                      <button
                        type="button"
                        className="empresa-modal__close"
                        onClick={attemptCloseProfileModal}
                        aria-label="Cerrar"
                      >
                        ×
                      </button>
                    </div>

                    <EmpresaPerfilPanel
                      ref={profilePanelRef}
                      perfil={perfil}
                      onUpdatePerfil={onUpdatePerfil}
                    />
                  </div>

                  {isProfileCloseConfirmOpen && (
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
                            onClick={handleDiscardProfileChangesAndClose}
                          >
                            Descartar cambios
                          </button>
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={handleSaveProfileChangesAndClose}
                          >
                            Guardar cambios
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default EmpresaDashboard
