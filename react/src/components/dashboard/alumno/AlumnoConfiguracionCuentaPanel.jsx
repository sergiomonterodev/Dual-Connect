import { useState } from 'react'

function AlumnoConfiguracionCuentaPanel({ onOpenProfile, onLogout }) {
  const [emailAvisos, setEmailAvisos] = useState(true)
  const [resumenSemanal, setResumenSemanal] = useState(true)
  const [recordatoriosDiario, setRecordatoriosDiario] = useState(false)

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Configuración de cuenta</h2>
      </div>

      <div className="d-grid gap-3">
        <article className="role-list-item" style={{ display: 'block' }}>
          <h3 className="mb-2">Preferencias</h3>
          <div className="d-grid gap-2">
            <label className="form-check form-switch mb-0">
              <input
                type="checkbox"
                className="form-check-input"
                checked={emailAvisos}
                onChange={(event) => setEmailAvisos(event.target.checked)}
              />
              <span className="form-check-label">Recibir avisos por email de cambios en candidaturas</span>
            </label>

            <label className="form-check form-switch mb-0">
              <input
                type="checkbox"
                className="form-check-input"
                checked={resumenSemanal}
                onChange={(event) => setResumenSemanal(event.target.checked)}
              />
              <span className="form-check-label">Recibir resumen semanal de actividad</span>
            </label>

            <label className="form-check form-switch mb-0">
              <input
                type="checkbox"
                className="form-check-input"
                checked={recordatoriosDiario}
                onChange={(event) => setRecordatoriosDiario(event.target.checked)}
              />
              <span className="form-check-label">Recibir recordatorios para completar el diario</span>
            </label>
          </div>
        </article>

        <article className="role-list-item" style={{ display: 'block' }}>
          <h3 className="mb-2">Datos y acceso</h3>
          <p className="mb-3">Actualiza tus datos personales y gestiona tu sesión.</p>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenProfile}>
              Editar mi perfil
            </button>
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}

export default AlumnoConfiguracionCuentaPanel
