function CentroDashboardStats({ resumen }) {
  return (
    <div className="row g-3 mb-3">
      <div className="col-6 col-md-3">
        <div className="card h-100 border-0 shadow-sm">
          <div className="card-body">
            <p className="text-uppercase text-muted small fw-bold mb-1">Centro</p>
            <p className="h5 fw-bold text-primary mb-1">{resumen?.nombre || '-'}</p>
            <span className="small text-muted">{resumen?.codigo || '-'}</span>
          </div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card h-100 border-0 shadow-sm">
          <div className="card-body">
            <p className="text-uppercase text-muted small fw-bold mb-1">Alumnos Totales</p>
            <p className="h5 fw-bold text-primary mb-1">{resumen?.alumnos_totales ?? 0}</p>
            <span className="small text-muted">{resumen?.municipio || '-'}</span>
          </div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card h-100 border-0 shadow-sm">
          <div className="card-body">
            <p className="text-uppercase text-muted small fw-bold mb-1">Con Candidaturas</p>
            <p className="h5 fw-bold text-primary mb-1">{resumen?.alumnos_con_candidaturas ?? 0}</p>
            <span className="small text-muted">Activos en procesos</span>
          </div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card h-100 border-0 shadow-sm">
          <div className="card-body">
            <p className="text-uppercase text-muted small fw-bold mb-1">Candidaturas Totales</p>
            <p className="h5 fw-bold text-primary mb-1">{resumen?.candidaturas_totales ?? 0}</p>
            <span className="small text-muted">Histórico</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CentroDashboardStats
