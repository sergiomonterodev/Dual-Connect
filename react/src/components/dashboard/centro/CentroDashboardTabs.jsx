function CentroDashboardTabs({ activeTab, onChange }) {
  return (
    <section className="role-tabs role-tabs--centro" aria-label="Secciones del dashboard de centro">
      <button
        type="button"
        className={`role-tab ${activeTab === 'alumnos' ? 'is-active' : ''}`}
        onClick={() => onChange('alumnos')}
      >
        Mis Alumnos
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'convenios' ? 'is-active' : ''}`}
        onClick={() => onChange('convenios')}
      >
        Convenios
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'seguimiento' ? 'is-active' : ''}`}
        onClick={() => onChange('seguimiento')}
      >
        Seguimiento
      </button>
    </section>
  )
}

export default CentroDashboardTabs
