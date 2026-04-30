function AlumnoPerfilPanel({ perfil }) {
  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Tu Perfil</h2>
      </div>

      <div className="role-profile-grid">
        <article className="role-profile-item"><span>Centro</span><strong>{perfil?.centro || '-'}</strong></article>
        <article className="role-profile-item"><span>Ciclo</span><strong>{perfil?.ciclo || '-'}</strong></article>
        <article className="role-profile-item"><span>Curso</span><strong>{perfil?.curso || '-'}</strong></article>
        <article className="role-profile-item"><span>Disponibilidad</span><strong>{perfil?.disponibilidad || '-'}</strong></article>
      </div>
    </section>
  )
}

export default AlumnoPerfilPanel