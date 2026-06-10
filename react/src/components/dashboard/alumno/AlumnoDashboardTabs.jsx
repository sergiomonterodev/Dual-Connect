function AlumnoDashboardTabs({ activeTab, onChange, notificacionesNoLeidas = 0 }) {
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
        <button
          type="button"
          className={`nav-link ${activeTab === 'guardadas' ? 'active' : ''}`}
          onClick={() => onChange('guardadas')}
        >
          Guardadas
        </button>
        <button
          type="button"
          className={`nav-link ${activeTab === 'notificaciones' ? 'active' : ''}`}
          onClick={() => onChange('notificaciones')}
        >
          Notificaciones
          {notificacionesNoLeidas > 0 && (
            <span className="badge text-bg-danger ms-1">{notificacionesNoLeidas}</span>
          )}
        </button>
      </div>
    </nav>
  )
}

export default AlumnoDashboardTabs
