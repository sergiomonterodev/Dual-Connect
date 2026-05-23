import { useState } from 'react'
import Paginador from '../../Paginador'

const FILTROS_VACIOS = { ciclo: '', modalidad: '', municipio: '' }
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

function AlumnoVacantesPanel({
  loading,
  vacantes,
  expandedVacancyId,
  toggleVacancyDetails,
  applyingVacancyId,
  onApplyToVacancy,
  onToggleGuardar,
  formatDate,
  yesNo,
}) {
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [pagina, setPagina] = useState(1)

  const ciclosDisponibles = [...new Set(vacantes.map((v) => v.ciclo))].filter(Boolean)
  const modalidadesDisponibles = [...new Set(vacantes.map((v) => v.modalidad))].filter(Boolean)
  const municipiosDisponibles = [...new Set(vacantes.map((v) => v.municipio))].filter(Boolean)

  const vacantesFiltradas = vacantes.filter((v) =>
    (!filtros.ciclo || v.ciclo === filtros.ciclo) &&
    (!filtros.modalidad || v.modalidad === filtros.modalidad) &&
    (!filtros.municipio || v.municipio === filtros.municipio)
  )

  const hayFiltros = filtros.ciclo || filtros.modalidad || filtros.municipio

  const handleFiltroChange = (e) => {
    const { name, value } = e.target
    setFiltros((prev) => ({ ...prev, [name]: value }))
    setPagina(1)
  }

  const vacantesPagina = vacantesFiltradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Vacantes Sugeridas</h2>
      </div>

      {!loading && vacantes.length > 0 && (
        <div className="alumno-filtros">
          <div className="alumno-filtros__selects">
            <select name="ciclo" value={filtros.ciclo} onChange={handleFiltroChange} className="form-select form-select-sm">
              <option value="">Todos los ciclos</option>
              {ciclosDisponibles.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select name="modalidad" value={filtros.modalidad} onChange={handleFiltroChange} className="form-select form-select-sm">
              <option value="">Todas las modalidades</option>
              {modalidadesDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select name="municipio" value={filtros.municipio} onChange={handleFiltroChange} className="form-select form-select-sm">
              <option value="">Todos los municipios</option>
              {municipiosDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="alumno-filtros__meta">
            <span className="alumno-filtros__count">
              Mostrando {vacantesFiltradas.length} de {vacantes.length} vacantes
            </span>
            {hayFiltros && (
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => { setFiltros(FILTROS_VACIOS); setPagina(1) }}>
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando vacantes...</p>
      ) : vacantes.length === 0 ? (
        <p className="text-muted fst-italic py-2">No hay vacantes sugeridas por ahora.</p>
      ) : vacantesFiltradas.length === 0 ? (
        <p className="text-muted fst-italic py-2">Ninguna vacante coincide con los filtros aplicados.</p>
      ) : (
        <>
          <div className="role-list role-list--staggered">
            {vacantesPagina.map((vacante) => (
              <article className="role-list-item" key={vacante.id}>
                <div className="role-vacancy-card__content">
                  <div className="alumno-vacante__empresa-row">
                    {vacante.empresa_logo_url ? (
                      <img
                        className="alumno-vacante__empresa-logo"
                        src={vacante.empresa_logo_url}
                        alt={`Logo de ${vacante.empresa}`}
                      />
                    ) : (
                      <span className="alumno-vacante__empresa-fallback" aria-hidden="true">
                        {vacante.empresa?.slice(0, 2)?.toUpperCase() || 'EM'}
                      </span>
                    )}
                    <h3>{vacante.titulo}</h3>
                  </div>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">{vacante.empresa} · {vacante.sector_empresa} · {vacante.municipio}</p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">{vacante.ciclo || '-'}</p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Curso objetivo (1º, 2º o ambos):</span>{' '}
                    <span className="alumno-vacante__meta-value">{formatCursoObjetivoLabel(vacante.curso_objetivo)}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Nº plazas:</span>{' '}
                    <span className="alumno-vacante__meta-value">{vacante.num_plazas ?? '-'}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--strong">
                    <span className="alumno-vacante__meta-label">Modalidad:</span>{' '}
                    <span className="alumno-vacante__meta-value">{vacante.modalidad || '-'}</span>
                  </p>
                  <p className="alumno-vacante__meta alumno-vacante__meta--date">Publicada el {formatPublicationDate(vacante.fecha_publicacion, formatDate)}</p>

                  {expandedVacancyId === vacante.id && (
                    <div className="role-vacancy-details">
                      <p><strong>Descripcion:</strong> {vacante.descripcion}</p>
                      <p><strong>Centros colaboradores:</strong> {vacante.centros_colaboradores || 'No especificado'}</p>
                      <p><strong>Modulos relacionados:</strong> {vacante.modulos_relacionados || 'No especificado'}</p>
                      <p><strong>Competencias:</strong> {vacante.competencias || 'No especificado'}</p>
                      <p><strong>Tareas principales:</strong> {vacante.tareas_principales || 'No especificado'}</p>
                      <p><strong>Herramientas:</strong> {vacante.herramientas || 'No especificado'}</p>
                      <p><strong>Objetivos formativos:</strong> {vacante.objetivos_formativos || 'No especificado'}</p>
                      <p><strong>Requisitos tecnicos:</strong> {vacante.requisitos_tecnicos || 'No especificado'}</p>
                      <p><strong>Requisitos personales:</strong> {vacante.requisitos_personales || 'No especificado'}</p>
                      <p><strong>Requisitos adicionales:</strong> {vacante.requisitos_adicionales || 'No especificado'}</p>
                      <p><strong>Detalle modalidad:</strong> {vacante.modalidad_detalle || 'No especificado'}</p>
                      {vacante.dias_presenciales && <p><strong>Dias presenciales:</strong> {vacante.dias_presenciales}</p>}
                      <p><strong>Lugar de practicas:</strong> {vacante.lugar_practicas || '-'}</p>
                      <p><strong>Remoto desde municipio del alumno:</strong> {yesNo(vacante.permite_remoto_municipio)}</p>
                    </div>
                  )}
                </div>
                <div className="role-list-item__actions">
                  <span className="badge text-bg-primary">{vacante.estado}</span>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm w-100"
                    onClick={() => toggleVacancyDetails(vacante.id)}
                  >
                    {expandedVacancyId === vacante.id ? 'Ocultar detalles' : 'Ver detalles'}
                  </button>
                  <button
                    type="button"
                    className={`btn w-100 ${vacante.aplicada ? 'btn-success' : 'btn-primary'}`}
                    onClick={() => onApplyToVacancy(vacante.id)}
                    disabled={vacante.aplicada || applyingVacancyId === vacante.id}
                  >
                    {vacante.aplicada
                      ? 'Inscrito'
                      : applyingVacancyId === vacante.id
                        ? 'Enviando...'
                        : 'Inscribirme'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm w-100 ${vacante.guardada ? 'btn-warning' : 'btn-outline-warning'}`}
                    onClick={() => onToggleGuardar(vacante.id)}
                  >
                    {vacante.guardada ? 'Guardada ★' : 'Guardar ☆'}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <Paginador
            total={vacantesFiltradas.length}
            porPagina={POR_PAGINA}
            paginaActual={pagina}
            onChange={setPagina}
          />
        </>
      )}
    </section>
  )
}

export default AlumnoVacantesPanel
