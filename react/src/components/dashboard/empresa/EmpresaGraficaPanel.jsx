import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Chart from 'chart.js/auto'

function EmpresaGraficaPanel({ vacantes, canAccessGrowthFeatures }) {
  const canvasRef = useRef(null)
  const navigate = useNavigate()
  const puedeVer = canAccessGrowthFeatures

  useEffect(() => {
    if (!canvasRef.current || vacantes.length === 0) return

    const labels = vacantes.map((v) => v.titulo.length > 20 ? v.titulo.slice(0, 20) + '…' : v.titulo)
    const data   = vacantes.map((v) => v.candidaturas)

    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Candidaturas',
          data,
          backgroundColor: '#2563eb',
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    })

    return () => chart.destroy()
  }, [vacantes])

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Candidaturas por Vacante</h2>
      </div>
      {vacantes.length === 0 ? (
        <p className="text-muted fst-italic py-2">No hay vacantes para mostrar.</p>
      ) : (
        <div style={{ position: 'relative' }}>
          <canvas ref={canvasRef} style={{ filter: puedeVer ? 'none' : 'blur(4px)' }} />
          {!puedeVer && (
            <div className="planes-overlay">
              <span className="badge text-bg-warning fs-6">🚀 Requiere plan Growth o superior</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/planes?scope=empresa')}
              >
                Ver planes
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default EmpresaGraficaPanel
