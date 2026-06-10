import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Chart from 'chart.js/auto'

function CentroGraficaPanel({ alumnos, planInfo }) {
  const canvasCiclosRef = useRef(null)
  const canvasEstadoRef = useRef(null)
  const navigate = useNavigate()

  const historialExtendido = planInfo?.limites?.historial_extendido ?? false

  useEffect(() => {
    if (!canvasCiclosRef.current || alumnos.length === 0) return

    const conteo = {}
    alumnos.forEach((a) => { conteo[a.ciclo] = (conteo[a.ciclo] || 0) + 1 })

    const chart = new Chart(canvasCiclosRef.current, {
      type: 'doughnut',
      data: {
        labels: Object.keys(conteo),
        datasets: [{ data: Object.values(conteo), backgroundColor: ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed'] }],
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } },
    })

    return () => chart.destroy()
  }, [alumnos])

  useEffect(() => {
    if (!canvasEstadoRef.current || alumnos.length === 0) return

    const estados = { 'En prácticas': 0, 'Con candidaturas': 0, 'Sin candidaturas': 0 }
    alumnos.forEach((a) => { if (estados[a.estado] !== undefined) estados[a.estado]++ })

    const chart = new Chart(canvasEstadoRef.current, {
      type: 'bar',
      data: {
        labels: Object.keys(estados),
        datasets: [{
          label: 'Alumnos',
          data: Object.values(estados),
          backgroundColor: ['#16a34a', '#d97706', '#94a3b8'],
          borderRadius: 6,
        }],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    })

    return () => chart.destroy()
  }, [alumnos])

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Estadísticas</h2>
      </div>
      {alumnos.length === 0 ? (
        <p className="text-muted fst-italic py-2">No hay datos para mostrar.</p>
      ) : (
        <div className="row g-4">
          <div className="col-md-5">
            <h6 className="text-muted mb-2">Alumnos por ciclo</h6>
            <canvas ref={canvasCiclosRef} />
          </div>
          <div className="col-md-7">
            <h6 className="text-muted mb-2">Estado de prácticas</h6>
            <canvas ref={canvasEstadoRef} />
          </div>
          {!historialExtendido && (
            <div className="col-12">
              <div className="alert alert-info d-flex align-items-center gap-3 mb-0 py-2">
                <span>🏆 El historial extendido y estadísticas avanzadas están disponibles en el plan <strong>Avanzado</strong>.</span>
                <button type="button" className="btn btn-primary btn-sm ms-auto" onClick={() => navigate('/planes?scope=centro')}>
                  Mejorar plan
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default CentroGraficaPanel
