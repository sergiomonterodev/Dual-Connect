import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Chart from 'chart.js/auto'
import CentroDashboardStats from './CentroDashboardStats'

const CHART_COLORS = [
  '#2563eb',
  '#4f46e5',
  '#0ea5e9',
  '#16a34a',
  '#d97706',
  '#64748b',
  '#db2777',
  '#9333ea',
  '#0891b2',
  '#65a30d',
]

function CentroInicioPanel({ resumen, seguimiento, alumnos, planInfo, onGoToAlumnos, onGoToSeguimiento }) {
  const canvasRef = useRef(null)
  const navigate = useNavigate()
  const alumnosFuente = useMemo(() => {
    if (Array.isArray(seguimiento) && seguimiento.length > 0) {
      return seguimiento
    }

    return Array.isArray(alumnos) ? alumnos : []
  }, [seguimiento, alumnos])

  const totalAlumnos = Number(resumen?.alumnos_totales ?? alumnosFuente.length ?? 0)
  const puedeVerGrafica = planInfo?.limites?.historial_extendido ?? false

  const distribucionCiclos = useMemo(() => {
    const conteo = {}

    alumnosFuente.forEach((alumno) => {
      const ciclo = alumno.ciclo || 'Sin ciclo'
      conteo[ciclo] = (conteo[ciclo] || 0) + 1
    })

    return Object.entries(conteo)
      .sort((a, b) => b[1] - a[1])
  }, [alumnosFuente])

  const distribucionCompacta = useMemo(() => distribucionCiclos, [distribucionCiclos])

  useEffect(() => {
    if (!canvasRef.current || !puedeVerGrafica || distribucionCompacta.length === 0) return undefined

    const viewportWidth = window.innerWidth
    const isMobile = viewportWidth <= 768

    const chart = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: distribucionCompacta.map(([ciclo]) => ciclo),
        datasets: [{
          data: distribucionCompacta.map(([, total]) => total),
          backgroundColor: distribucionCompacta.map((_, index) => CHART_COLORS[index % CHART_COLORS.length]),
          borderWidth: 0,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: isMobile ? '56%' : '62%',
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            callbacks: {
              label: (tooltipItem) => ` ${tooltipItem.label}: ${tooltipItem.raw} alumnos`,
            },
          },
        },
      },
    })

    return () => chart.destroy()
  }, [distribucionCompacta, puedeVerGrafica])

  return (
    <section className="role-panel role-panel--compact centro-home">
      <div className="role-panel__header centro-home__header">
        <div>
          <h2>Inicio</h2>
          <p className="centro-home__subtitle">Resumen rápido del estado de tus alumnos y candidaturas.</p>
        </div>
      </div>

      <CentroDashboardStats resumen={resumen} />

      <div className="row g-4 align-items-stretch">
        <div className="col-lg-6">
          <div className="centro-home__chart-card">
            <div className="centro-home__chart-head centro-home__chart-head--compact">
              <div>
                <h3>Distribución por ciclo</h3>
                <p>Vista compacta por ciclos</p>
              </div>
              <span className="badge text-bg-primary rounded-pill">{totalAlumnos} alumnos</span>
            </div>
            <div className="centro-home__chart-box centro-home__chart-box--compact">
              {!puedeVerGrafica ? (
                <div className="alert alert-info mb-0 centro-home__locked-chart" role="status">
                  <p className="mb-2">La gráfica está disponible solo en el plan <strong>Avanzado</strong>.</p>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/planes?scope=centro')}>
                    Mejorar plan
                  </button>
                </div>
              ) : distribucionCompacta.length === 0 ? (
                <p className="text-muted fst-italic mb-0">No hay datos suficientes para mostrar la gráfica.</p>
              ) : (
                <canvas ref={canvasRef} />
              )}
            </div>
            {puedeVerGrafica && distribucionCompacta.length > 0 && (
              <div className="centro-home__cycles-list" aria-label="Ciclos representados en la gráfica">
                {distribucionCompacta.map(([ciclo, total], index) => (
                  <div key={ciclo} className="centro-home__cycles-item">
                    <span
                      className="centro-home__cycles-dot"
                      style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      aria-hidden="true"
                    />
                    <span className="centro-home__cycles-name">{ciclo}</span>
                    <span className="centro-home__cycles-value">{total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="centro-home__quick-card">
            <div className="centro-home__chart-head">
              <h3>Accesos rápidos</h3>
              <p>Atajos para moverte por el panel</p>
            </div>

            <div className="d-grid gap-2">
              <button type="button" className="btn btn-primary" onClick={onGoToAlumnos}>
                Ver alumnos recientes
              </button>
              <button type="button" className="btn btn-outline-primary" onClick={onGoToSeguimiento}>
                Abrir seguimiento
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CentroInicioPanel