function EmpresaDashboardTabs({ activeTab, onChange }) {
  return (
    <nav aria-label="Secciones del dashboard de empresa">
      <div className="nav nav-tabs mb-3">
        <button
          type="button"
          className={`nav-link ${activeTab === 'vacantes' ? 'active' : ''}`}
          onClick={() => onChange('vacantes')}
        >
          Vacantes Activas
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'crear-vacante' ? 'active' : ''}`}
          onClick={() => onChange('crear-vacante')}
        >
          Crear Vacante
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'vacantes-cerradas' ? 'active' : ''}`}
          onClick={() => onChange('vacantes-cerradas')}
        >
          Vacantes Cerradas
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'candidatos' ? 'active' : ''}`}
          onClick={() => onChange('candidatos')}
        >
          Candidatos
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'graficas' ? 'active' : ''}`}
          onClick={() => onChange('graficas')}
        >
          Estadísticas
        </button>
      </div>
    </nav>
  )
}

export default EmpresaDashboardTabs
