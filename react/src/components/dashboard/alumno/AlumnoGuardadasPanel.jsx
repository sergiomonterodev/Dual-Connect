import { useState } from 'react'
import Paginador from '../../Paginador'

const POR_PAGINA = 6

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

function AlumnoGuardadasPanel({ loading, vacantes, expandedVacancyId, toggleVacancyDetails, applyingVacancyId, onApplyToVacancy, formatDate, onToggleGuardar, yesNo }) {
  const [pagina, setPagina] = useState(1)

  const vacantesPagina = vacantes.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Vacantes Guardadas</h2>
      </div>
      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando...</p>
      ) : vacantes.length === 0 ? (
        <p className="text-muted fst-italic py-2">No tienes vacantes guardadas.</p>
      ) : (
        <>
          <div className="role-list role-list--staggered">
            {vacantesPagina.map((v) => (
              <article className="role-list-item" key={v.id}>
                <div className="role-vacancy-card__content">
                  <div className="alumno-vacante__empresa-row">
                    {v.empresa_logo_url ? (
                      <img
                        className="alumno-vacante__empresa-logo"
                        src={v.empresa_logo_url}
                        alt={`Logo de ${v.empresa}`}
                      />
                    ) : (
                      <span className="alumno-vacante__empresa-fallback" aria-hidden="true">
                        {v.empresa?.slice(0, 2)?.toUpperCase() || 'EM'}
                      </span>
                    )}
                    <h3>{v.titulo || '-'}</h3>
                  </div>

                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    {[v.empresa, v.sector_empresa, v.municipio].filter(Boolean).join(' · ') || '-'}
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">{v.ciclo || '-'}</p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Curso objetivo (1º, 2º o ambos):</span>{' '}
                    <span className="alumno-vacante__meta-value">{formatCursoObjetivoLabel(v.curso_objetivo)}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Nº plazas:</span>{' '}
                    <span className="alumno-vacante__meta-value">{v.num_plazas ?? '-'}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Modalidad:</span>{' '}
                    <span className="alumno-vacante__meta-value">{v.modalidad || '-'}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--date">Publicada el {formatPublicationDate(v.fecha_publicacion, formatDate)}</p>

                  {expandedVacancyId === v.id && (
                    <div className="role-vacancy-details">
                      <p><strong>Descripcion:</strong> {v.descripcion || 'No especificado'}</p>
                      <p><strong>Centros colaboradores:</strong> {v.centros_colaboradores || 'No especificado'}</p>
                      <p><strong>Modulos relacionados:</strong> {v.modulos_relacionados || 'No especificado'}</p>
                      <p><strong>Competencias:</strong> {v.competencias || 'No especificado'}</p>
                      <p><strong>Tareas principales:</strong> {v.tareas_principales || 'No especificado'}</p>
                      <p><strong>Herramientas:</strong> {v.herramientas || 'No especificado'}</p>
                      <p><strong>Objetivos formativos:</strong> {v.objetivos_formativos || 'No especificado'}</p>
                      <p><strong>Requisitos tecnicos:</strong> {v.requisitos_tecnicos || 'No especificado'}</p>
                      <p><strong>Requisitos personales:</strong> {v.requisitos_personales || 'No especificado'}</p>
                      <p><strong>Requisitos adicionales:</strong> {v.requisitos_adicionales || 'No especificado'}</p>
                      <p><strong>Detalle modalidad:</strong> {v.modalidad_detalle || 'No especificado'}</p>
                      {v.dias_presenciales && <p><strong>Dias presenciales:</strong> {v.dias_presenciales}</p>}
                      <p><strong>Lugar de practicas:</strong> {v.lugar_practicas || '-'}</p>
                      <p><strong>Remoto desde municipio del alumno:</strong> {yesNo(v.permite_remoto_municipio)}</p>
                    </div>
                  )}
                </div>
                <div className="role-list-item__actions">
                  <span className={`badge ${v.estado === 'Abierta' ? 'text-bg-success' : 'text-bg-secondary'}`}>
                    {v.estado}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm w-100"
                    onClick={() => toggleVacancyDetails(v.id)}
                  >
                    {expandedVacancyId === v.id ? 'Ocultar detalles' : 'Ver detalles'}
                  </button>
                  <button
                    type="button"
                    className={`btn w-100 ${v.aplicada ? 'btn-success' : 'btn-primary'}`}
                    onClick={() => onApplyToVacancy(v.id)}
                    disabled={v.aplicada || applyingVacancyId === v.id}
                  >
                    {v.aplicada
                      ? 'Inscrito'
                      : applyingVacancyId === v.id
                        ? 'Enviando...'
                        : 'Inscribirme'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm w-100 btn-warning"
                    onClick={() => onToggleGuardar(v.id)}
                  >
                    Guardada ★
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
        </>
      )}
    </section>
  )
}

export default AlumnoGuardadasPanel
