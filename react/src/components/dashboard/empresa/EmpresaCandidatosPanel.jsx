import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Paginador from '../../Paginador'

const POR_PAGINA = 6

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
  const [pagina, setPagina] = useState(1)
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroVacante, setFiltroVacante] = useState('')
  const puedeEvaluar = canAccessGrowthFeatures
  const candidatos = useMemo(() => vacantes.flatMap((vacante) =>
    (vacante.inscritos || []).map((inscrito) => ({
      ...inscrito,
      vacante_titulo: vacante.titulo,
    }))
  ), [vacantes])

  const vacantesDisponibles = useMemo(() => {
    return [...new Set(candidatos.map((inscrito) => inscrito.vacante_titulo).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  }, [candidatos])

  const candidatosFiltrados = useMemo(() => {
    const estadoNormalizado = filtroEstado.trim().toLowerCase()
    const vacanteSeleccionada = filtroVacante.trim()

    return candidatos.filter((inscrito) => {
      const coincideEstado = !estadoNormalizado || (inscrito.estado || '').toLowerCase() === estadoNormalizado
      const coincideVacante = !vacanteSeleccionada || (inscrito.vacante_titulo || '') === vacanteSeleccionada

      return coincideEstado && coincideVacante
    })
  }, [candidatos, filtroEstado, filtroVacante])

  const totalPaginas = Math.ceil(candidatosFiltrados.length / POR_PAGINA)
  const candidatosPagina = candidatosFiltrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  useEffect(() => {
    if (pagina > totalPaginas && totalPaginas > 0) {
      setPagina(totalPaginas)
    }

    if (totalPaginas === 0 && pagina !== 1) {
      setPagina(1)
    }
  }, [pagina, totalPaginas])

  useEffect(() => {
    setPagina(1)
  }, [filtroEstado, filtroVacante])

  const handleFiltroEstadoChange = (event) => {
    setFiltroEstado(event.target.value)
  }

  const handleFiltroVacanteChange = (event) => {
    setFiltroVacante(event.target.value)
  }

  const limpiarFiltros = () => {
    setFiltroEstado('')
    setFiltroVacante('')
  }

  const hayFiltros = Boolean(filtroEstado || filtroVacante)

  return (
    <section className="empresa-panel empresa-panel--compact">
      <div className="empresa-panel__header">
        <h2>Todos los Candidatos</h2>
      </div>

      <div className="alumno-filtros" style={{ marginBottom: '14px' }}>
        <div className="alumno-filtros__selects empresa-candidate-filters__controls">
          <select
            className="form-select form-select-sm"
            value={filtroEstado}
            onChange={handleFiltroEstadoChange}
          >
            <option value="">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Aceptada">Aceptada</option>
            <option value="Rechazada">Rechazada</option>
          </select>
          <select
            className="form-select form-select-sm"
            value={filtroVacante}
            onChange={handleFiltroVacanteChange}
          >
            <option value="">Todas las vacantes</option>
            {vacantesDisponibles.map((vacante) => (
              <option key={vacante} value={vacante}>{vacante}</option>
            ))}
          </select>
        </div>

        <div className="alumno-filtros__meta">
          <span className="alumno-filtros__count">
            {candidatosFiltrados.length} candidato{candidatosFiltrados.length !== 1 ? 's' : ''}
          </span>
          {hayFiltros && (
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={limpiarFiltros}>
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando candidatos...</p>
      ) : candidatosFiltrados.length === 0 ? (
        <p className="text-muted fst-italic py-2">Aún no hay candidatos en ninguna de tus vacantes.</p>
      ) : (
        <div style={{ position: 'relative' }}>
          <div className={`empresa-management-applications${!puedeEvaluar ? ' is-blurred' : ''}`} style={{ filter: !puedeEvaluar ? 'blur(3px)' : 'none', pointerEvents: !puedeEvaluar ? 'none' : 'auto' }}>
            {candidatosPagina.map((inscrito) => (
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

          <Paginador
            total={candidatosFiltrados.length}
            porPagina={POR_PAGINA}
            paginaActual={pagina}
            onChange={setPagina}
          />

          {!puedeEvaluar && (
            <div className="planes-overlay">
              <span className="badge text-bg-warning fs-6">🚀 Evaluación disponible desde Growth</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/planes?scope=empresa')}
              >
                Mejorar plan
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default EmpresaCandidatosPanel
