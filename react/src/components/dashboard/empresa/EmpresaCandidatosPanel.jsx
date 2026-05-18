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

function EmpresaCandidatosPanel({
  loading,
  vacantes,
  expandedCandidateDetailsId,
  updatingCandidaturaId,
  onToggleCandidateDetails,
  onApplicationStatusChange,
}) {
  const candidatos = vacantes.flatMap((vacante) =>
    (vacante.inscritos || []).map((inscrito) => ({
      ...inscrito,
      vacante_titulo: vacante.titulo,
    }))
  )

  return (
    <section className="empresa-panel empresa-panel--compact">
      <div className="empresa-panel__header">
        <h2>Todos los Candidatos</h2>
      </div>

      {loading ? (
        <p className="empresa-empty-state">Cargando candidatos...</p>
      ) : candidatos.length === 0 ? (
        <p className="empresa-empty-state">Aún no hay candidatos en ninguna de tus vacantes.</p>
      ) : (
        <div className="empresa-management-applications">
          {candidatos.map((inscrito) => (
            <article key={inscrito.id} className="empresa-management-application">
              {inscrito.detalles?.foto_url ? (
                <img
                  className="empresa-avatar empresa-avatar--application empresa-avatar--application-photo"
                  src={inscrito.detalles.foto_url}
                  alt={`Foto de ${inscrito.nombre}`}
                />
              ) : (
                <div className="empresa-avatar empresa-avatar--application">{initialsFromName(inscrito.nombre)}</div>
              )}
              <div>
                <h4>{inscrito.nombre}</h4>
                <p>{inscrito.vacante_titulo} · {inscrito.fecha}</p>
              </div>
              <span className={`empresa-estado-pill empresa-estado-pill--${inscrito.estado?.toLowerCase().replace(' ', '-')}`}>
                {inscrito.estado}
              </span>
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
                  {expandedCandidateDetailsId === inscrito.id ? 'Ocultar ficha' : 'Ver ficha'}
                </button>
              </div>

              {expandedCandidateDetailsId === inscrito.id && (
                <div className="empresa-candidate-details">
                  <p><strong>DNI:</strong> {inscrito.detalles?.dni || '-'}</p>
                  <p><strong>Ciclo:</strong> {inscrito.detalles?.ciclo || '-'}</p>
                  <p><strong>Curso:</strong> {inscrito.detalles?.curso || '-'}</p>
                  <p><strong>Municipio:</strong> {inscrito.detalles?.municipio || '-'}</p>
                  <p><strong>Disponibilidad:</strong> {inscrito.detalles?.disponibilidad || '-'}</p>
                  <p>
                    <strong>CV:</strong>{' '}
                    {inscrito.detalles?.cv_url
                      ? <a href={inscrito.detalles.cv_url} target="_blank" rel="noreferrer">Ver CV</a>
                      : 'Sin CV'}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default EmpresaCandidatosPanel
