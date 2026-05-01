import { useState } from 'react'
import AlumnoSidebar from '../../sidebar/AlumnoSidebar'
import AlumnoTopbar from './AlumnoTopbar'
import AlumnoDashboardTabs from './AlumnoDashboardTabs'
import AlumnoPerfilPanel from './AlumnoPerfilPanel'
import AlumnoCandidaturasPanel from './AlumnoCandidaturasPanel'
import AlumnoVacantesPanel from './AlumnoVacantesPanel'
import AlumnoDiarioPanel from './AlumnoDiarioPanel'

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

function AlumnoDashboard({ userName, greeting, loading, error, perfil, candidaturas, vacantes, entradas, onLogout, onApplyToVacancy, applyingVacancyId, onUpdatePerfil, onUploadCv, onCrearEntrada, onUpdateEntrada, onDeleteEntrada }) {
  const [expandedVacancyId, setExpandedVacancyId] = useState(null)
  const [activeTab, setActiveTab] = useState('perfil')

  const toggleVacancyDetails = (vacancyId) => {
    setExpandedVacancyId((current) => (current === vacancyId ? null : vacancyId))
  }

  return (
    <div className="dashboard-page dashboard-page--alumno">
      <AlumnoSidebar candidaturasCount={candidaturas.length} onLogout={onLogout} />

      <div className="empresa-shell role-shell role-shell--alumno">
        <AlumnoTopbar />

        <main className="empresa-dashboard role-dashboard role-dashboard--alumno">
          <section className="empresa-dashboard__hero role-hero role-hero--alumno">
            <div>
              <h1>Hola, {userName}</h1>
              <p>{greeting}. Sigue avanzando en tus candidaturas.</p>
            </div>
          </section>

          {error && <p className="error-box">{error}</p>}

          <AlumnoDashboardTabs activeTab={activeTab} onChange={setActiveTab} />

          <div className="empresa-dashboard__grid role-grid role-grid--alumno">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
              {activeTab === 'perfil' && (
                <AlumnoPerfilPanel
                  perfil={perfil}
                  onUpdatePerfil={onUpdatePerfil}
                  onUploadCv={onUploadCv}
                />
              )}

              {activeTab === 'candidaturas' && (
                <AlumnoCandidaturasPanel
                  loading={loading}
                  candidaturas={candidaturas}
                  formatDate={formatDate}
                />
              )}

              {activeTab === 'vacantes' && (
                <AlumnoVacantesPanel
                  loading={loading}
                  vacantes={vacantes}
                  expandedVacancyId={expandedVacancyId}
                  toggleVacancyDetails={toggleVacancyDetails}
                  applyingVacancyId={applyingVacancyId}
                  onApplyToVacancy={onApplyToVacancy}
                  formatDate={formatDate}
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
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AlumnoDashboard
