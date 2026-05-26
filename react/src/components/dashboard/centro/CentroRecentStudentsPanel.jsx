import { useState } from 'react'
import Paginador from '../../Paginador'

const FILTROS_VACIOS = { busqueda: '', ciclo: '', disponibilidad: '' }
const POR_PAGINA = 10

function CentroRecentStudentsPanel({ loading, alumnos, onGetAlumnoDiario }) {
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [pagina, setPagina] = useState(1)
  const [diarioModalOpen, setDiarioModalOpen] = useState(false)
  const [diarioLoading, setDiarioLoading] = useState(false)
  const [diarioError, setDiarioError] = useState('')
  const [alumnoDiario, setAlumnoDiario] = useState(null)
  const [detallesAlumno, setDetallesAlumno] = useState(null)
  const [entradasDiario, setEntradasDiario] = useState([])
  const [activeModalTab, setActiveModalTab] = useState('detalles')

  const ciclosDisponibles = [...new Set(alumnos.map((a) => a.ciclo))].filter(Boolean)
  const disponibilidadesDisponibles = [...new Set(alumnos.map((a) => a.disponibilidad))].filter(Boolean)

  const alumnosFiltrados = alumnos.filter((a) =>
    (!filtros.busqueda || a.nombre.toLowerCase().includes(filtros.busqueda.toLowerCase())) &&
    (!filtros.ciclo || a.ciclo === filtros.ciclo) &&
    (!filtros.disponibilidad || a.disponibilidad === filtros.disponibilidad)
  )

  const hayFiltros = filtros.busqueda || filtros.ciclo || filtros.disponibilidad

  const handleFiltroChange = (e) => {
    const { name, value } = e.target
    setFiltros((prev) => ({ ...prev, [name]: value }))
    setPagina(1)
  }

  const openDiarioModal = async (alumno) => {
    if (!onGetAlumnoDiario) {
      return
    }

    try {
      setDiarioError('')
      setDiarioLoading(true)
      setDiarioModalOpen(true)

      const data = await onGetAlumnoDiario(alumno.id)
      setAlumnoDiario(data.alumno || alumno)
      setDetallesAlumno(data.detalles || {})
      setEntradasDiario(data.entradas || [])
      setActiveModalTab('detalles')
    } catch (error) {
      setAlumnoDiario(alumno)
      setEntradasDiario([])
      setDiarioError(error?.response?.data?.message || 'No se pudo cargar el diario de prácticas.')
    } finally {
      setDiarioLoading(false)
    }
  }

  const closeDiarioModal = () => {
    setDiarioModalOpen(false)
  }

  const alumnosPagina = alumnosFiltrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Alumnos del Centro</h2>
      </div>

      {!loading && alumnos.length > 0 && (
        <div className="alumno-filtros mb-3">
          <div className="alumno-filtros__selects">
            <input
              type="text"
              name="busqueda"
              className="form-control form-control-sm"
              placeholder="Buscar por nombre..."
              value={filtros.busqueda}
              onChange={handleFiltroChange}
            />
            <select name="ciclo" className="form-select form-select-sm" value={filtros.ciclo} onChange={handleFiltroChange}>
              <option value="">Todos los ciclos</option>
              {ciclosDisponibles.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select name="disponibilidad" className="form-select form-select-sm" value={filtros.disponibilidad} onChange={handleFiltroChange}>
              <option value="">Todas las disponibilidades</option>
              {disponibilidadesDisponibles.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="alumno-filtros__meta">
            <span className="alumno-filtros__count">
              Mostrando {alumnosFiltrados.length} de {alumnos.length} alumnos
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
        <p className="text-muted fst-italic py-2">Cargando alumnos...</p>
      ) : alumnos.length === 0 ? (
        <p className="text-muted fst-italic py-2">No hay alumnos registrados en este centro.</p>
      ) : alumnosFiltrados.length === 0 ? (
        <p className="text-muted fst-italic py-2">Ningún alumno coincide con los filtros.</p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Nombre</th>
                  <th>Ciclo</th>
                  <th>Curso</th>
                  <th>Disponibilidad</th>
                  <th>Municipio</th>
                  <th className="text-end">Diario</th>
                </tr>
              </thead>
              <tbody>
                {alumnosPagina.map((alumno) => (
                  <tr key={alumno.id}>
                    <td>
                      <button
                        type="button"
                        className="btn btn-link p-0 text-start"
                        onClick={() => openDiarioModal(alumno)}
                      >
                        {alumno.nombre}
                      </button>
                    </td>
                    <td>{alumno.ciclo}</td>
                    <td>{alumno.curso}</td>
                    <td>{alumno.disponibilidad}</td>
                    <td>{alumno.municipio || '-'}</td>
                    <td className="text-end">
                      <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => openDiarioModal(alumno)}>
                        Ver diario
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginador
            total={alumnosFiltrados.length}
            porPagina={POR_PAGINA}
            paginaActual={pagina}
            onChange={setPagina}
          />
        </>
      )}

      {diarioModalOpen && (
        <div className="empresa-modal-backdrop" onClick={closeDiarioModal}>
          <div className="empresa-modal" onClick={(event) => event.stopPropagation()}>
            <div className="empresa-modal__header">
              <h2>{alumnoDiario?.nombre || 'Alumno'}</h2>
              <button
                type="button"
                className="empresa-modal__close"
                onClick={closeDiarioModal}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <ul className="nav nav-tabs mb-3" role="tablist">
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link ${activeModalTab === 'detalles' ? 'active' : ''}`}
                  onClick={() => setActiveModalTab('detalles')}
                  role="tab"
                >
                  Detalles
                </button>
              </li>
              <li className="nav-item" role="presentation">
                <button
                  className={`nav-link ${activeModalTab === 'diario' ? 'active' : ''}`}
                  onClick={() => setActiveModalTab('diario')}
                  role="tab"
                >
                  Diario
                </button>
              </li>
            </ul>

            {diarioLoading ? (
              <p className="text-muted fst-italic py-2">Cargando información...</p>
            ) : diarioError ? (
              <p className="alert alert-danger py-2 mb-0">{diarioError}</p>
            ) : (
              <>
                {activeModalTab === 'detalles' && (
                  <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                      <article className="role-profile-item">
                        <span>DNI</span>
                        <strong>{detallesAlumno?.dni || '-'}</strong>
                      </article>
                      <article className="role-profile-item">
                        <span>Sexo</span>
                        <strong>{detallesAlumno?.sexo || '-'}</strong>
                      </article>
                      <article className="role-profile-item">
                        <span>Disponibilidad</span>
                        <strong>{detallesAlumno?.disponibilidad || '-'}</strong>
                      </article>
                      <article className="role-profile-item">
                        <span>Municipio</span>
                        <strong>{detallesAlumno?.municipio || '-'}</strong>
                      </article>
                      <article className="role-profile-item">
                        <span>Ciclo</span>
                        <strong>{alumnoDiario?.ciclo || '-'}</strong>
                      </article>
                      <article className="role-profile-item">
                        <span>Curso</span>
                        <strong>{alumnoDiario?.curso || '-'}</strong>
                      </article>
                    </div>

                    <article className="role-profile-item" style={{ marginBottom: '12px' }}>
                      <span>Email</span>
                      <strong>{alumnoDiario?.email || '-'}</strong>
                    </article>

                    {detallesAlumno?.foto_url && (
                      <div style={{ marginBottom: '12px' }}>
                        <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#6b7590', textTransform: 'uppercase', fontWeight: 600 }}>Foto</p>
                        <img src={detallesAlumno.foto_url} alt="Foto del alumno" style={{ maxWidth: '100%', borderRadius: '8px', maxHeight: '120px', objectFit: 'cover' }} />
                      </div>
                    )}

                    {detallesAlumno?.cv_url && (
                      <a href={detallesAlumno.cv_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                        Descargar CV
                      </a>
                    )}
                  </div>
                )}

                {activeModalTab === 'diario' && (
                  <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                    {entradasDiario.length === 0 ? (
                      <p className="text-muted fst-italic py-2 mb-0">Este alumno aún no tiene entradas en su diario.</p>
                    ) : (
                      <div className="role-list">
                        {entradasDiario.map((entrada) => (
                          <article key={entrada.id} className="role-list-item" style={{ display: 'block' }}>
                            <h3>{entrada.titulo}</h3>
                            <p><strong>Fecha:</strong> {entrada.fecha || '-'}</p>
                            <p><strong>Horas:</strong> {entrada.horas ?? '-'}</p>
                            <p style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>{entrada.contenido || '-'}</p>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default CentroRecentStudentsPanel
