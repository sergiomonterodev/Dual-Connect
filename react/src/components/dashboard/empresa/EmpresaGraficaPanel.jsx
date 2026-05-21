import { useEffect, useRef } from 'react'
import Chart from 'chart.js/auto'

function EmpresaGraficaPanel({ vacantes }) {
  const canvasRef = useRef(null)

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
        <canvas ref={canvasRef} />
      )}
    </section>
  )
}

export default EmpresaGraficaPanel
