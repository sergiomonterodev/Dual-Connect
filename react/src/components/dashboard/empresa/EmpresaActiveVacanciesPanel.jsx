function estadoBadgeClass(estado) {
  const e = estado?.toLowerCase().replace(' ', '-')
  if (e === 'abierta') return 'badge text-bg-success'
  if (e === 'cerrada') return 'badge text-bg-danger'
  if (e === 'en-proceso') return 'badge text-bg-warning text-dark'
  return 'badge text-bg-secondary'
}

function EmpresaActiveVacanciesPanel({
  loading,
  vacantes,
  editingVacancyId,
  onEditVacancy,
  onDeleteVacancy,
  onCloseVacancy,
  onShowClosed,
  formatDate,
}) {
  return (
    <section className="empresa-panel">
      <div className="empresa-panel__header">
        <h2>Vacantes Activas</h2>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={onShowClosed}
        >
          Ver vacantes cerradas
        </button>
      </div>

      <div className="empresa-card-grid empresa-card-grid--vacancies">
        {loading ? (
          <p className="text-muted fst-italic py-2">Cargando vacantes...</p>
        ) : vacantes.length === 0 ? (
          <p className="text-muted fst-italic py-2">No tienes vacantes publicadas aún.</p>
        ) : vacantes.map((vacancy) => (
          <article key={vacancy.id} className="empresa-vacancy-card">
            <div className="empresa-vacancy-card__top">
              {vacancy.empresa_logo_url ? (
                <img
                  className="empresa-vacancy-card__icon"
                  src={vacancy.empresa_logo_url}
                  alt="Logo de la empresa"
                />
              ) : (
                <div className="empresa-vacancy-card__icon">▣</div>
              )}
              <div>
                <h3>{vacancy.titulo}</h3>
                <p>{vacancy.municipio} · {vacancy.modalidad}</p>
              </div>
              <span className={estadoBadgeClass(vacancy.estado)}>{vacancy.estado}</span>
            </div>

            <span className="empresa-vacancy-card__ciclo">Ciclo: {vacancy.ciclo}</span>

            <div className="empresa-vacancy-card__meta">
              <span>Cierra: {formatDate(vacancy.fecha_cierre)}</span>
              <span>{vacancy.dias_restantes} dia{vacancy.dias_restantes === 1 ? '' : 's'} restantes</span>
              <div className="empresa-dots" aria-hidden="true">
                <span /><span /><span /><span />
              </div>
            </div>

            <div className="empresa-vacancy-card__footer">
              <span className="empresa-candidate-count">{vacancy.candidaturas} candidatura{vacancy.candidaturas !== 1 ? 's' : ''}</span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onCloseVacancy(vacancy.id)}
                >
                  Cerrar vacante
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onEditVacancy(vacancy)}
                >
                  {editingVacancyId === vacancy.id ? 'Editando...' : 'Editar'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => onDeleteVacancy(vacancy.id)}
                >
                  Eliminar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

    </section>
  )
}

export default EmpresaActiveVacanciesPanel
