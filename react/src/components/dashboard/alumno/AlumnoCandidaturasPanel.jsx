import { useState } from 'react'
import Paginador from '../../Paginador'

const POR_PAGINA = 5

function formatPublicationDate(value, fallbackFormatter) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return fallbackFormatter ? fallbackFormatter(value) : '-'
  }

  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatCursoObjetivoLabel(value) {
  const normalized = String(value || '').trim().toLowerCase()

  if (normalized === '1' || normalized === '1o' || normalized === '1º' || normalized === 'primero') {
    return '1º'
  }

  if (normalized === '2' || normalized === '2o' || normalized === '2º' || normalized === 'segundo') {
    return '2º'
  }

  if (normalized.includes('amb')) {
    return 'Ambos'
  }

  return value || '-'
}

function badgeEstado(estado) {
  if (estado === 'Aceptada') return 'text-bg-success'
  if (estado === 'Rechazada') return 'text-bg-danger'
  if (estado === 'Abierta') return 'text-bg-primary'
  return 'text-bg-secondary'
}

function AlumnoCandidaturasPanel({ loading, candidaturas, expandedVacancyId, toggleVacancyDetails, applyingVacancyId, onApplyToVacancy, onToggleGuardar, formatDate, yesNo }) {
  const [pagina, setPagina] = useState(1)

  const candidaturasPagina = candidaturas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Mis Candidaturas</h2>
      </div>

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando candidaturas...</p>
      ) : candidaturas.length === 0 ? (
        <p className="text-muted fst-italic py-2">Aún no has enviado candidaturas.</p>
      ) : (
        <>
          <div className="role-list role-list--staggered">
            {candidaturasPagina.map((candidatura) => (
              <article className="role-list-item" key={candidatura.id}>
                <div className="role-vacancy-card__content">
                  <div className="alumno-vacante__empresa-row">
                    {candidatura.empresa_logo_url ? (
                      <img
                        className="alumno-vacante__empresa-logo"
                        src={candidatura.empresa_logo_url}
                        alt={`Logo de ${candidatura.empresa}`}
                      />
                    ) : (
                      <span className="alumno-vacante__empresa-fallback" aria-hidden="true">
                        {candidatura.empresa?.slice(0, 2)?.toUpperCase() || 'EM'}
                      </span>
                    )}
                    <h3>{candidatura.vacante || '-'}</h3>
                  </div>

                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    {[candidatura.empresa, candidatura.sector_empresa, candidatura.municipio].filter(Boolean).join(' · ') || '-'}
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">{candidatura.ciclo || '-'}</p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Curso objetivo (1º, 2º o ambos):</span>{' '}
                    <span className="alumno-vacante__meta-value">{formatCursoObjetivoLabel(candidatura.curso_objetivo)}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Nº plazas:</span>{' '}
                    <span className="alumno-vacante__meta-value">{candidatura.num_plazas ?? '-'}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Modalidad:</span>{' '}
                    <span className="alumno-vacante__meta-value">{candidatura.modalidad || '-'}</span>
                  </p>

                  <p className="alumno-vacante__meta alumno-vacante__meta--date">
                    {candidatura.fecha_publicacion ? 'Publicada el ' : 'Solicitada el '}
                    {formatPublicationDate(candidatura.fecha_publicacion || candidatura.fecha_solicitud, formatDate)}
                  </p>

                  {candidatura.estado === 'Aceptada' && candidatura.evaluacion && (
                    <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                      <span className="alumno-vacante__meta-label">Evaluación:</span>{' '}
                      <span className="alumno-vacante__meta-value">★ {candidatura.evaluacion.nota}/10</span>
                      {candidatura.evaluacion.comentario && (
                        <span className="alumno-vacante__meta-value"> — "{candidatura.evaluacion.comentario}"</span>
                      )}
                    </p>
                  )}

                  {expandedVacancyId === (candidatura.vacante_id ?? candidatura.id) && (
                    <div className="role-vacancy-details">
                      <p><strong>Descripcion:</strong> {candidatura.descripcion || 'No especificado'}</p>
                      <p><strong>Centros colaboradores:</strong> {candidatura.centros_colaboradores || 'No especificado'}</p>
                      <p><strong>Modulos relacionados:</strong> {candidatura.modulos_relacionados || 'No especificado'}</p>
                      <p><strong>Competencias:</strong> {candidatura.competencias || 'No especificado'}</p>
                      <p><strong>Tareas principales:</strong> {candidatura.tareas_principales || 'No especificado'}</p>
                      <p><strong>Herramientas:</strong> {candidatura.herramientas || 'No especificado'}</p>
                      <p><strong>Objetivos formativos:</strong> {candidatura.objetivos_formativos || 'No especificado'}</p>
                      <p><strong>Requisitos tecnicos:</strong> {candidatura.requisitos_tecnicos || 'No especificado'}</p>
                      <p><strong>Requisitos personales:</strong> {candidatura.requisitos_personales || 'No especificado'}</p>
                      <p><strong>Requisitos adicionales:</strong> {candidatura.requisitos_adicionales || 'No especificado'}</p>
                      <p><strong>Detalle modalidad:</strong> {candidatura.modalidad_detalle || 'No especificado'}</p>
                      {candidatura.dias_presenciales && <p><strong>Dias presenciales:</strong> {candidatura.dias_presenciales}</p>}
                      <p><strong>Lugar de practicas:</strong> {candidatura.lugar_practicas || '-'}</p>
                      <p><strong>Remoto desde municipio del alumno:</strong> {yesNo(candidatura.permite_remoto_municipio)}</p>
                    </div>
                  )}
                </div>

                <div className="role-list-item__actions">
                  <span className={`badge ${badgeEstado(candidatura.estado)}`}>{candidatura.estado}</span>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm w-100"
                    onClick={() => toggleVacancyDetails(candidatura.vacante_id ?? candidatura.id)}
                  >
                    {expandedVacancyId === (candidatura.vacante_id ?? candidatura.id) ? 'Ocultar detalles' : 'Ver detalles'}
                  </button>
                  <button
                    type="button"
                    className={`btn w-100 ${candidatura.aplicada ? 'btn-success' : 'btn-primary'}`}
                    onClick={() => onApplyToVacancy(candidatura.vacante_id ?? candidatura.id)}
                    disabled={candidatura.aplicada || applyingVacancyId === (candidatura.vacante_id ?? candidatura.id)}
                  >
                    {candidatura.aplicada
                      ? 'Inscrito'
                      : applyingVacancyId === (candidatura.vacante_id ?? candidatura.id)
                        ? 'Enviando...'
                        : 'Inscribirme'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm w-100 ${candidatura.guardada ? 'btn-warning' : 'btn-outline-warning'}`}
                    onClick={() => onToggleGuardar(candidatura.vacante_id ?? candidatura.id)}
                  >
                    {candidatura.guardada ? 'Guardada ★' : 'Guardar ☆'}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <Paginador
            total={candidaturas.length}
            porPagina={POR_PAGINA}
            paginaActual={pagina}
            onChange={setPagina}
          />
        </>
      )}
    </section>
  )
}

export default AlumnoCandidaturasPanel
