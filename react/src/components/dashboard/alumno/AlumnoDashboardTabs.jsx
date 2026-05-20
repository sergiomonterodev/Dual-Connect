function AlumnoDashboardTabs({ activeTab, onChange }) {
  return (
    <nav aria-label="Secciones del dashboard de alumno">
      <div className="nav nav-tabs mb-3">
        <button
          type="button"
          className={`nav-link ${activeTab === 'vacantes' ? 'active' : ''}`}
          onClick={() => onChange('vacantes')}
        >
          Vacantes Sugeridas
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'candidaturas' ? 'active' : ''}`}
          onClick={() => onChange('candidaturas')}
        >
          Mis Candidaturas
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'diario' ? 'active' : ''}`}
          onClick={() => onChange('diario')}
        >
          Diario de Prácticas
        </button>
      </div>
    </nav>
  )
}

export default AlumnoDashboardTabs
