import { useState } from 'react'
import Paginador from '../../Paginador'

const FILTROS_VACIOS = { busqueda: '', ciclo: '', disponibilidad: '' }
const POR_PAGINA = 10

function CentroRecentStudentsPanel({ loading, alumnos }) {
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [pagina, setPagina] = useState(1)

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
                </tr>
              </thead>
              <tbody>
                {alumnosPagina.map((alumno) => (
                  <tr key={alumno.id}>
                    <td>{alumno.nombre}</td>
                    <td>{alumno.ciclo}</td>
                    <td>{alumno.curso}</td>
                    <td>{alumno.disponibilidad}</td>
                    <td>{alumno.municipio || '-'}</td>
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
    </section>
  )
}

export default CentroRecentStudentsPanel
