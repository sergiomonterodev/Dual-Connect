function CentroDashboardTabs({ activeTab, onChange }) {
  return (
    <nav aria-label="Secciones del dashboard de centro">
      <div className="nav nav-tabs mb-3">
        <button
          type="button"
          className={`nav-link ${activeTab === 'alumnos' ? 'active' : ''}`}
          onClick={() => onChange('alumnos')}
        >
          Mis Alumnos
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'convenios' ? 'active' : ''}`}
          onClick={() => onChange('convenios')}
        >
          Convenios
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'seguimiento' ? 'active' : ''}`}
          onClick={() => onChange('seguimiento')}
        >
          Seguimiento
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

export default CentroDashboardTabs
