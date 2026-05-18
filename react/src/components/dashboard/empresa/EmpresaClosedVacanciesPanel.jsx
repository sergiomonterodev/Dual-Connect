import { useState } from 'react'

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
  onEvaluarAlumno,
}) {
  const [evaluandoId, setEvaluandoId] = useState(null)
  const [evalForm, setEvalForm] = useState({ nota: '', comentario: '' })
  const [guardandoEval, setGuardandoEval] = useState(false)

  const handleAbrirEval = (inscritoId) => {
    setEvaluandoId(inscritoId)
    setEvalForm({ nota: '', comentario: '' })
  }

  const handleCancelarEval = () => {
    setEvaluandoId(null)
    setEvalForm({ nota: '', comentario: '' })
  }

  const handleGuardarEval = async (inscritoId) => {
    try {
      setGuardandoEval(true)
      await onEvaluarAlumno(inscritoId, { nota: Number(evalForm.nota), comentario: evalForm.comentario })
      setEvaluandoId(null)
      setEvalForm({ nota: '', comentario: '' })
    } finally {
      setGuardandoEval(false)
    }
  }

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

                      {inscrito.estado === 'Aceptada' && (
                        inscrito.evaluacion ? (
                          <div className="empresa-candidate-details">
                            <p><strong>Evaluación:</strong> ★ {inscrito.evaluacion.nota}/10</p>
                            {inscrito.evaluacion.comentario && (
                              <p><strong>Comentario:</strong> {inscrito.evaluacion.comentario}</p>
                            )}
                          </div>
                        ) : evaluandoId === inscrito.id ? (
                          <div className="empresa-candidate-details">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                Nota (1-10)
                                <input
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={evalForm.nota}
                                  onChange={(e) => setEvalForm((f) => ({ ...f, nota: e.target.value }))}
                                  style={{ marginLeft: '8px', width: '60px' }}
                                />
                              </label>
                              <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                Comentario (opcional)
                                <textarea
                                  value={evalForm.comentario}
                                  onChange={(e) => setEvalForm((f) => ({ ...f, comentario: e.target.value }))}
                                  rows={2}
                                  maxLength={1000}
                                  style={{ display: 'block', width: '100%', marginTop: '4px', resize: 'vertical' }}
                                />
                              </label>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                  type="button"
                                  className="empresa-cta empresa-cta--green"
                                  disabled={!evalForm.nota || guardandoEval}
                                  onClick={() => handleGuardarEval(inscrito.id)}
                                >
                                  {guardandoEval ? 'Guardando...' : 'Guardar evaluación'}
                                </button>
                                <button
                                  type="button"
                                  className="empresa-cta empresa-cta--red"
                                  disabled={guardandoEval}
                                  onClick={handleCancelarEval}
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div style={{ marginTop: '8px' }}>
                            <button
                              type="button"
                              className="empresa-cta empresa-cta--blue"
                              onClick={() => handleAbrirEval(inscrito.id)}
                            >
                              Evaluar
                            </button>
                          </div>
                        )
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
