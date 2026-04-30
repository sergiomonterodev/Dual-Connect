function CentroDashboardStats({ resumen }) {
  return (
    <div className="role-kpis">
      <article className="role-kpi-card">
        <h2>Centro</h2>
        <p>{resumen?.nombre || '-'}</p>
        <span>{resumen?.codigo || '-'}</span>
      </article>
      <article className="role-kpi-card">
        <h2>Alumnos Totales</h2>
        <p>{resumen?.alumnos_totales ?? 0}</p>
        <span>{resumen?.municipio || '-'}</span>
      </article>
      <article className="role-kpi-card">
        <h2>Con Candidaturas</h2>
        <p>{resumen?.alumnos_con_candidaturas ?? 0}</p>
        <span>Activos en procesos</span>
      </article>
      <article className="role-kpi-card">
        <h2>Candidaturas Totales</h2>
        <p>{resumen?.candidaturas_totales ?? 0}</p>
        <span>Historico</span>
      </article>
    </div>
  )
}

export default CentroDashboardStats