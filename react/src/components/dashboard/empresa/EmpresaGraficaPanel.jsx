import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Chart from 'chart.js/auto'

function EmpresaGraficaPanel({ vacantes, canAccessGrowthFeatures }) {
  const canvasRef = useRef(null)
  const navigate = useNavigate()
  const puedeVer = canAccessGrowthFeatures

  useEffect(() => {
    if (!canvasRef.current || vacantes.length === 0) return

    const labels = vacantes.map((_, index) => `V${index + 1}`)
    const fullTitles = vacantes.map((v) => v.titulo || 'Sin titulo')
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
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? -1
                const code = idx >= 0 ? `V${idx + 1}` : ''
                const title = fullTitles[idx] || 'Sin titulo'
                return `${code} - ${title}`
              },
            },
          },
        },
        scales: {
          x: {
            ticks: {
              maxRotation: 0,
              minRotation: 0,
              autoSkip: false,
              padding: 10,
            },
          },
          y: { beginAtZero: true, ticks: { stepSize: 1 } },
        },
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
        <>
          <div
            className="empresa-chart-wrap"
            style={{
              position: 'relative',
              height: `${Math.max(300, 220 + vacantes.length * 36)}px`,
            }}
          >
            <canvas ref={canvasRef} style={{ filter: puedeVer ? 'none' : 'blur(4px)' }} />
            {!puedeVer && (
              <div className="planes-overlay">
                <span className="badge text-bg-warning fs-6">🚀 Requiere plan Growth o superior</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/planes?scope=empresa')}
                >
                  Mejorar plan
                </button>
              </div>
            )}
          </div>
          <div className="empresa-chart-legend" aria-label="Listado de vacantes en la gráfica">
            {vacantes.map((vacante, index) => (
              <p key={vacante.id || `${vacante.titulo}-${index}`} className="empresa-chart-legend__item">
                <strong>V{index + 1}:</strong> {vacante.titulo || 'Sin titulo'} <span>({vacante.candidaturas} candidaturas)</span>
              </p>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default EmpresaGraficaPanel
