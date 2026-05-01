function CentroTopbar() {
  return (
    <header className="empresa-topbar role-topbar role-topbar--centro">
      <div className="empresa-search">
        <span aria-hidden="true">⌕</span>
        <input type="text" placeholder="Buscar alumnos o ciclos" aria-label="Buscar" />
        <span aria-hidden="true">▾</span>
      </div>

      <div className="empresa-topbar__actions">
        <button type="button" className="empresa-topbar__icon" aria-label="Busqueda">⌕</button>
        <button type="button" className="empresa-topbar__icon" aria-label="Panel">▣</button>
        <button type="button" className="empresa-topbar__icon empresa-topbar__icon--badge" aria-label="Alertas">4</button>
        <div className="empresa-avatar empresa-avatar--topbar">CE</div>
      </div>
    </header>
  )
}

export default CentroTopbar