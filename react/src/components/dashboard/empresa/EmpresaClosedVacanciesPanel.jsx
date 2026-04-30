function initialsFromName(name) {
  if (!name) {
    return 'DC'
  }

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || '')
    .join('')
}

function EmpresaClosedVacanciesPanel({
  loading,
  vacantes,
  expandedManagedVacancyId,
  expandedCandidateDetailsId,
  updatingCandidaturaId,
  onToggleManagedVacancy,
  onToggleCandidateDetails,
  onApplicationStatusChange,
}) {
  return (
    <section className="empresa-panel empresa-panel--compact">
      <div className="empresa-panel__header">
        <h2>Vacantes Cerradas</h2>
      </div>

      {loading ? (
        <p className="empresa-empty-state">Cargando vacantes cerradas...</p>
      ) : vacantes.length === 0 ? (
        <p className="empresa-empty-state">No tienes vacantes cerradas todavía.</p>
      ) : (
        <div className="empresa-management-list">
          {vacantes.map((vacancy) => (
            <article key={vacancy.id} className="empresa-management-card">
              <header className="empresa-management-card__header">
                <div>
                  <h3>{vacancy.titulo}</h3>
                  <p>{vacancy.ciclo} · {vacancy.municipio} · {vacancy.modalidad}</p>
                </div>
                <button
                  type="button"
                  className="empresa-cta empresa-cta--blue"
                  onClick={() => onToggleManagedVacancy(vacancy.id)}
                >
                  {expandedManagedVacancyId === vacancy.id ? 'Ocultar candidatos' : 'Ver candidatos'}
                </button>
              </header>

              {expandedManagedVacancyId === vacancy.id && (!vacancy.inscritos?.length ? (
                <p className="empresa-empty-state">Sin candidatos inscritos en esta vacante.</p>
              ) : (
                <div className="empresa-management-applications">
                  {vacancy.inscritos.map((inscrito) => (
                    <article key={inscrito.id} className="empresa-management-application">
                      <div className="empresa-avatar empresa-avatar--application">{initialsFromName(inscrito.nombre)}</div>
                      <div>
                        <h4>{inscrito.nombre}</h4>
                        <p>{inscrito.fecha}</p>
                      </div>
                      <span className={`empresa-estado-pill empresa-estado-pill--${inscrito.estado?.toLowerCase().replace(' ', '-')}`}>{inscrito.estado}</span>
                      <div className="empresa-management-application__actions">
                        <button
                          type="button"
                          className="empresa-cta empresa-cta--green"
                          disabled={updatingCandidaturaId === inscrito.id || inscrito.estado === 'Aceptada'}
                          onClick={() => onApplicationStatusChange(inscrito.id, 'Aceptada')}
                        >
                          Aceptar
                        </button>
                        <button
                          type="button"
                          className="empresa-cta empresa-cta--red"
                          disabled={updatingCandidaturaId === inscrito.id || inscrito.estado === 'Rechazada'}
                          onClick={() => onApplicationStatusChange(inscrito.id, 'Rechazada')}
                        >
                          Rechazar
                        </button>
                        <button
                          type="button"
                          className="empresa-cta empresa-cta--blue"
                          onClick={() => onToggleCandidateDetails(inscrito.id)}
                        >
                          {expandedCandidateDetailsId === inscrito.id ? 'Ocultar detalles' : 'Detalles'}
                        </button>
                      </div>

                      {expandedCandidateDetailsId === inscrito.id && (
                        <div className="empresa-candidate-details">
                          <p><strong>DNI:</strong> {inscrito.detalles?.dni || '-'}</p>
                          <p><strong>Curso:</strong> {inscrito.detalles?.curso || '-'}</p>
                          <p><strong>Ciclo:</strong> {inscrito.detalles?.ciclo || '-'}</p>
                          <p><strong>Municipio:</strong> {inscrito.detalles?.municipio || '-'}</p>
                          <p><strong>Disponibilidad:</strong> {inscrito.detalles?.disponibilidad || '-'}</p>
                          <p><strong>CV:</strong> {inscrito.detalles?.cv_url || '-'}</p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ))}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default EmpresaClosedVacanciesPanel