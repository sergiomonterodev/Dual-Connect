import { useState } from 'react'
import api from '../../../services/api'

function initialsFromName(nombre) {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

function estadoBadgeClass(estado) {
  if (estado === 'En prácticas') return 'badge text-bg-success'
  if (estado === 'Pendiente diario (min 4)') return 'badge text-bg-info text-dark'
  if (estado === 'Con candidaturas') return 'badge text-bg-warning text-dark'
  return 'badge text-bg-secondary'
}

function CentroSeguimientoPanel({ loading, alumnos, planInfo }) {
  const [filtroEstado, setFiltroEstado] = useState('')
  const [exportando, setExportando] = useState(false)

  const puedeExportar = planInfo?.limites?.exportacion_csv ?? false

  const alumnosFiltrados = filtroEstado
    ? alumnos.filter((a) => a.estado === filtroEstado)
    : alumnos

  const enPracticas = alumnos.filter((a) => a.estado === 'En prácticas').length
  const pendienteDiario = alumnos.filter((a) => a.estado === 'Pendiente diario (min 4)').length
  const conCandidaturas = alumnos.filter((a) => a.estado === 'Con candidaturas').length
  const sinAsignar = alumnos.filter((a) => a.estado === 'Sin candidaturas').length

  const handleExportar = async () => {
    try {
      setExportando(true)
      const response = await api.get('/centro/seguimiento/exportar', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `seguimiento_${new Date().toISOString().slice(0, 10)}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } finally {
      setExportando(false)
    }
  }

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Seguimiento de Prácticas</h2>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={puedeExportar ? handleExportar : undefined}
          disabled={!puedeExportar || exportando}
          title={puedeExportar ? 'Exportar a CSV' : 'Requiere plan Plus o superior'}
        >
          {exportando ? 'Exportando...' : `Exportar CSV${!puedeExportar ? ' 🔒' : ''}`}
        </button>
      </div>

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando seguimiento...</p>
      ) : (
        <>
          <div className="centro-seguimiento__stats">
            <div className="centro-seguimiento__stat">
              <span className="badge text-bg-success">{enPracticas}</span>
              <span>En prácticas</span>
            </div>
            <div className="centro-seguimiento__stat">
              <span className="badge text-bg-info text-dark">{pendienteDiario}</span>
              <span>Pendiente diario (min 4)</span>
            </div>
            <div className="centro-seguimiento__stat">
              <span className="badge text-bg-warning text-dark">{conCandidaturas}</span>
              <span>Con candidaturas</span>
            </div>
            <div className="centro-seguimiento__stat">
              <span className="badge text-bg-secondary">{sinAsignar}</span>
              <span>Sin asignar</span>
            </div>
          </div>

          <div className="centro-seguimiento__filtro">
            <select
              className="form-select form-select-sm"
              style={{ maxWidth: '220px' }}
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="">Todos los alumnos</option>
              <option value="En prácticas">En prácticas</option>
              <option value="Pendiente diario (min 4)">Pendiente diario (min 4)</option>
              <option value="Con candidaturas">Con candidaturas</option>
              <option value="Sin candidaturas">Sin asignar</option>
            </select>
          </div>

          {alumnosFiltrados.length === 0 ? (
            <p className="text-muted fst-italic py-2">No hay alumnos en esta categoría.</p>
          ) : (
            <ul className="role-list">
              {alumnosFiltrados.map((alumno) => (
                <li key={alumno.id} className="role-list-item">
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flex: 1, minWidth: 0 }}>
                    <div className="empresa-avatar empresa-avatar--candidate" aria-hidden="true">
                      {initialsFromName(alumno.nombre || '?')}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3>{alumno.nombre || '-'}</h3>
                      <p>{alumno.ciclo} · {alumno.curso} · {alumno.disponibilidad || '-'}</p>
                      {alumno.empresa_asignada && (
                        <p style={{ color: '#1a7a3c', fontWeight: 600, marginTop: '4px' }}>
                          {alumno.empresa_asignada.nombre} — {alumno.empresa_asignada.vacante_titulo}
                        </p>
                      )}
                      {alumno.estado === 'Pendiente diario (min 4)' && (
                        <p style={{ color: '#0b5880', fontWeight: 600, marginTop: '4px' }}>
                          Entradas de diario: {alumno.entradas_diario || 0}/4
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="role-list-item__actions" style={{ alignSelf: 'center' }}>
                    <span className={estadoBadgeClass(alumno.estado)}>{alumno.estado}</span>
                    {alumno.total_candidaturas > 0 && (
                      <p style={{ fontSize: '12px', color: '#6b7590', textAlign: 'right', margin: '4px 0 0' }}>
                        {alumno.total_candidaturas} candidatura{alumno.total_candidaturas !== 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  )
}

export default CentroSeguimientoPanel
