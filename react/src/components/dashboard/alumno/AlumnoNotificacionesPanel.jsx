import { useEffect, useState } from 'react'
import api from '../../../services/api'

function getNotificationType(message) {
  const text = String(message || '').toLowerCase()

  if (text.includes('rechazada')) return 'rejected'
  if (text.includes('aceptada')) return 'accepted'
  if (text.includes('inscrito') || text.includes('inscripcion') || text.includes('inscripción')) return 'applied'

  return 'default'
}

function AlumnoNotificacionesPanel({ onMarcarLeidas }) {
  const [notificaciones, setNotificaciones] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api.get('/alumno/notificaciones')
      .then(async (res) => {
        if (!active) return

        const loaded = res.data.notificaciones || []
        setNotificaciones(loaded)

        if (loaded.some((n) => !n.leida)) {
          setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })))
          await onMarcarLeidas()
        }
      })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [onMarcarLeidas])

  const handleMarcar = async () => {
    await onMarcarLeidas()
    setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })))
  }

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Notificaciones</h2>
        {notificaciones.some((n) => !n.leida) && (
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleMarcar}>
            Marcar todas como leídas
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-muted fst-italic">Cargando...</p>
      ) : notificaciones.length === 0 ? (
        <p className="empresa-empty-state">No tienes notificaciones.</p>
      ) : (
        <div className="role-list">
          {notificaciones.map((n) => {
            const type = getNotificationType(n.mensaje)

            return (
            <article
              key={n.id}
              className={`role-list-item role-list-item--notif role-list-item--notif-${type}${n.leida ? '' : ' role-list-item--unread'}`}
            >
              <div>
                <p style={{ margin: 0 }}>{n.mensaje}</p>
                <span className="text-muted" style={{ fontSize: '12px' }}>{n.fecha}</span>
              </div>
              {!n.leida && <span className="badge text-bg-danger">Nueva</span>}
            </article>
          )})}
        </div>
      )}
    </section>
  )
}

export default AlumnoNotificacionesPanel
