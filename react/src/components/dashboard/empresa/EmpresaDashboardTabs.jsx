function EmpresaDashboardTabs({ activeTab, onChange }) {
  return (
    <section className="role-tabs role-tabs--empresa" aria-label="Secciones del dashboard de empresa">
      <button
        type="button"
        className={`role-tab ${activeTab === 'vacantes' ? 'is-active' : ''}`}
        onClick={() => onChange('vacantes')}
      >
        Vacantes Activas
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'crear-vacante' ? 'is-active' : ''}`}
        onClick={() => onChange('crear-vacante')}
      >
        Crear Vacante
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'vacantes-cerradas' ? 'is-active' : ''}`}
        onClick={() => onChange('vacantes-cerradas')}
      >
        Vacantes Cerradas
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'candidatos' ? 'is-active' : ''}`}
        onClick={() => onChange('candidatos')}
      >
        Candidatos
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'perfil' ? 'is-active' : ''}`}
        onClick={() => onChange('perfil')}
      >
        Mi Perfil
      </button>
    </section>
  )
}

export default EmpresaDashboardTabs