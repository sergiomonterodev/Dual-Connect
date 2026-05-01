function AlumnoCandidaturasPanel({ loading, candidaturas, formatDate }) {
  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Mis Candidaturas</h2>
      </div>

      {loading ? (
        <p className="empresa-empty-state">Cargando candidaturas...</p>
      ) : candidaturas.length === 0 ? (
        <p className="empresa-empty-state">Aún no has enviado candidaturas.</p>
      ) : (
        <div className="role-list">
          {candidaturas.map((candidatura) => (
            <article className="role-list-item" key={candidatura.id}>
              <div>
                <h3>{candidatura.vacante}</h3>
                <p>{candidatura.empresa} · {candidatura.municipio} · {candidatura.modalidad}</p>
                <p>Solicitada el {formatDate(candidatura.fecha_solicitud)}</p>
              </div>
              <span className="role-pill">{candidatura.estado}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AlumnoCandidaturasPanel