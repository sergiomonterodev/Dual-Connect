import AdminCiclosPanel from './AdminCiclosPanel'

function AdminDashboard({ userName, greeting, loading, error, ciclos, onCreateCiclo, onUpdateCiclo, onLogout }) {
  return (
    <div className="dashboard-page">
      <main className="login-main">
        <section className="login-panel" style={{ maxWidth: '800px', width: '100%' }} aria-label="Panel de administración">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h1 style={{ margin: 0 }}>{greeting}, {userName}</h1>
              <p className="text-muted mb-0">Panel de administración</p>
            </div>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>

          {error && <p className="alert alert-danger py-2 mb-3">{error}</p>}

          <AdminCiclosPanel
            loading={loading}
            ciclos={ciclos}
            onCreateCiclo={onCreateCiclo}
            onUpdateCiclo={onUpdateCiclo}
          />
        </section>
      </main>
    </div>
  )
}

export default AdminDashboard
