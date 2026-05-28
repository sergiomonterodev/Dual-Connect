import { useNavigate } from 'react-router-dom'

function initialsFromName(name) {
  if (!name) return 'DC'
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((chunk) => chunk[0]?.toUpperCase() || '').join('')
}

function estadoBadgeClass(estado) {
  const e = estado?.toLowerCase().replace(' ', '-')
  if (e === 'aceptada') return 'badge text-bg-success'
  if (e === 'rechazada') return 'badge text-bg-danger'
  return 'badge text-bg-warning text-dark'
}

function EmpresaCandidatosPanel({
  loading,
  vacantes,
  expandedCandidateDetailsId,
  updatingCandidaturaId,
  onToggleCandidateDetails,
  onApplicationStatusChange,
  canAccessGrowthFeatures,
}) {
  const navigate = useNavigate()
  const puedeEvaluar = canAccessGrowthFeatures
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
        <p className="text-muted fst-italic py-2">Cargando candidatos...</p>
      ) : candidatos.length === 0 ? (
        <p className="text-muted fst-italic py-2">Aún no hay candidatos en ninguna de tus vacantes.</p>
      ) : (
        <div style={{ position: 'relative' }}>
          <div className={`empresa-management-applications${!puedeEvaluar ? ' is-blurred' : ''}`} style={{ filter: !puedeEvaluar ? 'blur(3px)' : 'none', pointerEvents: !puedeEvaluar ? 'none' : 'auto' }}>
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
                <span className={estadoBadgeClass(inscrito.estado)}>{inscrito.estado}</span>
                <div className="empresa-management-application__actions">
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    disabled={updatingCandidaturaId === inscrito.id || inscrito.estado === 'Aceptada'}
                    onClick={() => onApplicationStatusChange(inscrito.id, 'Aceptada')}
                  >
                    Aceptar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={updatingCandidaturaId === inscrito.id || inscrito.estado === 'Rechazada'}
                    onClick={() => onApplicationStatusChange(inscrito.id, 'Rechazada')}
                  >
                    Rechazar
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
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

          {!puedeEvaluar && (
            <div className="planes-overlay">
              <span className="badge text-bg-warning fs-6">🚀 Evaluación disponible desde Growth</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/planes?scope=empresa')}
              >
                Ver planes
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default EmpresaCandidatosPanel
