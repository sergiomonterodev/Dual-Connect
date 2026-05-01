function AlumnoDashboardTabs({ activeTab, onChange }) {
  return (
    <section className="role-tabs role-tabs--alumno" aria-label="Secciones del dashboard de alumno">
      <button
        type="button"
        className={`role-tab ${activeTab === 'perfil' ? 'is-active' : ''}`}
        onClick={() => onChange('perfil')}
      >
        Tu Perfil
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'vacantes' ? 'is-active' : ''}`}
        onClick={() => onChange('vacantes')}
      >
        Vacantes Sugeridas
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'candidaturas' ? 'is-active' : ''}`}
        onClick={() => onChange('candidaturas')}
      >
        Mis Candidaturas
      </button>
      <button
        type="button"
        className={`role-tab ${activeTab === 'diario' ? 'is-active' : ''}`}
        onClick={() => onChange('diario')}
      >
        Diario de Prácticas
      </button>
    </section>
  )
}

export default AlumnoDashboardTabs
