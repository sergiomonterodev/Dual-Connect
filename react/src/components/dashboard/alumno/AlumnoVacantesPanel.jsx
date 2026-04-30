function AlumnoVacantesPanel({
  loading,
  vacantes,
  expandedVacancyId,
  toggleVacancyDetails,
  applyingVacancyId,
  onApplyToVacancy,
  formatDate,
  yesNo,
}) {
  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Vacantes Sugeridas</h2>
      </div>

      {loading ? (
        <p className="empresa-empty-state">Cargando vacantes...</p>
      ) : vacantes.length === 0 ? (
        <p className="empresa-empty-state">No hay vacantes sugeridas por ahora.</p>
      ) : (
        <div className="role-list">
          {vacantes.map((vacante) => (
            <article className="role-list-item" key={vacante.id}>
              <div className="role-vacancy-card__content">
                <h3>{vacante.titulo}</h3>
                <p>{vacante.empresa} · {vacante.sector_empresa} · {vacante.municipio}</p>
                <p>{vacante.ciclo} · {vacante.curso_objetivo} · {vacante.num_plazas} plaza{vacante.num_plazas !== 1 ? 's' : ''}</p>
                <p>Publicada el {formatDate(vacante.fecha_publicacion)} · Modalidad: {vacante.modalidad}</p>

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
                <span className="role-pill role-pill--blue">{vacante.estado}</span>
                <button
                  type="button"
                  className="empresa-secondary-link role-details-toggle"
                  onClick={() => toggleVacancyDetails(vacante.id)}
                >
                  {expandedVacancyId === vacante.id ? 'Ocultar detalles' : 'Ver detalles'}
                </button>
                <button
                  type="button"
                  className={`empresa-cta ${vacante.aplicada ? 'empresa-cta--green' : 'empresa-cta--blue'}`}
                  onClick={() => onApplyToVacancy(vacante.id)}
                  disabled={vacante.aplicada || applyingVacancyId === vacante.id}
                >
                  {vacante.aplicada
                    ? 'Inscrito'
                    : applyingVacancyId === vacante.id
                      ? 'Enviando...'
                      : 'Inscribirme'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AlumnoVacantesPanel