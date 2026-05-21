import { useState } from 'react'
import Paginador from '../../Paginador'

const POR_PAGINA = 6

function AlumnoGuardadasPanel({ loading, vacantes, formatDate, onToggleGuardar }) {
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
          <div className="role-list">
            {vacantesPagina.map((v) => (
              <article className="role-list-item" key={v.id}>
                <div>
                  <h3>{v.titulo}</h3>
                  <p>{v.empresa} · {v.municipio} · {v.modalidad}</p>
                  <p>{v.ciclo} · {v.num_plazas} plaza{v.num_plazas !== 1 ? 's' : ''}</p>
                  <p className="text-muted small">Publicada el {formatDate(v.fecha_publicacion)}</p>
                </div>
                <div className="role-list-item__actions">
                  <span className={`badge ${v.estado === 'Abierta' ? 'text-bg-success' : 'text-bg-secondary'}`}>
                    {v.estado}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline-warning btn-sm"
                    onClick={() => onToggleGuardar(v.id)}
                  >
                    Eliminar ★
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
