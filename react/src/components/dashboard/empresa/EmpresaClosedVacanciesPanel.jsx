import { useState } from 'react'
import Paginador from '../../Paginador'

const POR_PAGINA = 5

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
  onShowActiveVacancies,
}) {
  const [pagina, setPagina] = useState(1)
  const [evaluandoId, setEvaluandoId] = useState(null)
  const [evalForm, setEvalForm] = useState({ nota: '', comentario: '' })
  const [guardandoEval, setGuardandoEval] = useState(false)
  const selectedVacancy = vacantes.find((vacancy) => vacancy.id === expandedManagedVacancyId) || null

  const vacantesPagina = vacantes.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  const handleAbrirEval = (inscrito) => {
    setEvaluandoId(inscrito.id)
    setEvalForm({
      nota: inscrito.evaluacion?.nota?.toString() || '',
      comentario: inscrito.evaluacion?.comentario || '',
    })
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
    <section className="empresa-panel empresa-panel--compact empresa-panel--closed">
      <div className="empresa-panel__header">
        <h2>Vacantes Cerradas</h2>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={onShowActiveVacancies}
        >
          Ver vacantes activas
        </button>
      </div>

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando vacantes cerradas...</p>
      ) : vacantes.length === 0 ? (
        <p className="text-muted fst-italic py-2">No tienes vacantes cerradas todavía.</p>
      ) : (
        <>
        <div className="empresa-management-list">
          {vacantesPagina.map((vacancy) => (
            <article
              key={vacancy.id}
              className="empresa-management-card"
            >
              <header className="empresa-management-card__header">
                <div className="empresa-management-card__summary">
                  {vacancy.empresa_logo_url ? (
                    <img
                      className="empresa-vacancy-card__icon"
                      src={vacancy.empresa_logo_url}
                      alt="Logo de la empresa"
                    />
                  ) : (
                    <div className="empresa-vacancy-card__icon">▣</div>
                  )}
                  <div className="empresa-management-card__text">
                    <h3>{vacancy.titulo}</h3>
                    <p>{vacancy.ciclo} · {vacancy.municipio} · {vacancy.modalidad}</p>
                  </div>
                </div>
              </header>

              <div className="empresa-management-card__actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onToggleManagedVacancy(vacancy.id)}
                >
                  Ver candidatos
                </button>
              </div>
            </article>
          ))}
        </div>
        <Paginador
          total={vacantes.length}
          porPagina={POR_PAGINA}
          paginaActual={pagina}
          onChange={setPagina}
        />

        {selectedVacancy && (
          <div className="empresa-modal-backdrop" onClick={() => onToggleManagedVacancy(selectedVacancy.id)}>
            <div className="empresa-modal" style={{ maxWidth: '960px' }} onClick={(event) => event.stopPropagation()}>
              <div className="empresa-modal__header">
                <h2>Candidatos de {selectedVacancy.titulo}</h2>
                <button
                  type="button"
                  className="empresa-modal__close"
                  onClick={() => onToggleManagedVacancy(selectedVacancy.id)}
                  aria-label="Cerrar"
                >
                  ×
                </button>
              </div>

              {!selectedVacancy.inscritos?.length ? (
                <p className="text-muted fst-italic py-2">Sin candidatos inscritos en esta vacante.</p>
              ) : (
                <div className="empresa-management-applications">
                  {selectedVacancy.inscritos.map((inscrito) => (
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
                        <p>{inscrito.fecha}</p>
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
                          {expandedCandidateDetailsId === inscrito.id ? 'Ocultar detalles' : 'Detalles'}
                        </button>
                        {inscrito.estado === 'Aceptada' && evaluandoId !== inscrito.id && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleAbrirEval(inscrito)}
                          >
                            {inscrito.evaluacion ? 'Cambiar evaluación' : 'Evaluar'}
                          </button>
                        )}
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
                        evaluandoId === inscrito.id ? (
                          <div className="empresa-candidate-details">
                            <div className="d-flex flex-column gap-2">
                              <label className="fw-semibold small">
                                Nota (1-10)
                                <input
                                  type="number"
                                  min="1"
                                  max="10"
                                  className="form-control form-control-sm d-inline-block ms-2"
                                  style={{ width: '70px' }}
                                  value={evalForm.nota}
                                  onChange={(e) => setEvalForm((f) => ({ ...f, nota: e.target.value }))}
                                />
                              </label>
                              <label className="fw-semibold small">
                                Comentario (opcional)
                                <textarea
                                  className="form-control form-control-sm mt-1"
                                  value={evalForm.comentario}
                                  onChange={(e) => setEvalForm((f) => ({ ...f, comentario: e.target.value }))}
                                  rows={2}
                                  maxLength={1000}
                                  style={{ resize: 'vertical' }}
                                />
                              </label>
                              <div className="d-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  disabled={!evalForm.nota || guardandoEval}
                                  onClick={() => handleGuardarEval(inscrito.id)}
                                >
                                  {guardandoEval ? 'Guardando...' : 'Guardar evaluación'}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary btn-sm"
                                  disabled={guardandoEval}
                                  onClick={handleCancelarEval}
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : inscrito.evaluacion ? (
                          <div className="empresa-candidate-details">
                            <p><strong>Evaluación:</strong> ★ {inscrito.evaluacion.nota}/10</p>
                            {inscrito.evaluacion.comentario && (
                              <p><strong>Comentario:</strong> {inscrito.evaluacion.comentario}</p>
                            )}
                          </div>
                        ) : null
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        </>
      )}
    </section>
  )
}

export default EmpresaClosedVacanciesPanel
