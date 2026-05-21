import { useState } from 'react'
import Paginador from '../../Paginador'

const POR_PAGINA = 5

function badgeEstado(estado) {
  if (estado === 'Aceptada') return 'text-bg-success'
  if (estado === 'Rechazada') return 'text-bg-danger'
  return 'text-bg-secondary'
}

function AlumnoCandidaturasPanel({ loading, candidaturas, formatDate }) {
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
          <div className="role-list">
            {candidaturasPagina.map((candidatura) => (
              <article className="role-list-item" key={candidatura.id}>
                <div>
                  <h3>{candidatura.vacante}</h3>
                  <p>{candidatura.empresa} · {candidatura.municipio} · {candidatura.modalidad}</p>
                  <p>Solicitada el {formatDate(candidatura.fecha_solicitud)}</p>
                  {candidatura.estado === 'Aceptada' && candidatura.evaluacion && (
                    <p style={{ marginTop: '4px', color: '#2563eb', fontWeight: 500 }}>
                      Evaluación: ★ {candidatura.evaluacion.nota}/10
                      {candidatura.evaluacion.comentario && (
                        <span style={{ fontWeight: 400, color: 'inherit' }}> — "{candidatura.evaluacion.comentario}"</span>
                      )}
                    </p>
                  )}
                </div>
                <span className={`badge ${badgeEstado(candidatura.estado)}`}>{candidatura.estado}</span>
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
