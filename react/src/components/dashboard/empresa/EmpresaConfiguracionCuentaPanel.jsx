import { useState } from 'react'

function EmpresaConfiguracionCuentaPanel({ onOpenProfile, onLogout }) {
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [weeklySummary, setWeeklySummary] = useState(true)
  const [confirmActions, setConfirmActions] = useState(true)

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
                checked={emailAlerts}
                onChange={(event) => setEmailAlerts(event.target.checked)}
              />
              <span className="form-check-label">Recibir avisos por email de nuevas candidaturas</span>
            </label>

            <label className="form-check form-switch mb-0">
              <input
                type="checkbox"
                className="form-check-input"
                checked={weeklySummary}
                onChange={(event) => setWeeklySummary(event.target.checked)}
              />
              <span className="form-check-label">Recibir resumen semanal de actividad</span>
            </label>

            <label className="form-check form-switch mb-0">
              <input
                type="checkbox"
                className="form-check-input"
                checked={confirmActions}
                onChange={(event) => setConfirmActions(event.target.checked)}
              />
              <span className="form-check-label">Mostrar confirmaciones antes de acciones críticas</span>
            </label>
          </div>
        </article>

        <article className="role-list-item" style={{ display: 'block' }}>
          <h3 className="mb-2">Datos y seguridad</h3>
          <p className="mb-3">Gestiona los datos principales de tu empresa y el acceso a la cuenta.</p>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenProfile}>
              Editar perfil de empresa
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

export default EmpresaConfiguracionCuentaPanel
