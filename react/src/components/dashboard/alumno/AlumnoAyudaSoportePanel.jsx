function AlumnoAyudaSoportePanel() {
  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Ayuda y soporte</h2>
      </div>

      <div className="d-grid gap-3">
        <article className="role-list-item" style={{ display: 'block' }}>
          <h3 className="mb-2">Preguntas frecuentes</h3>
          <details className="mb-2">
            <summary>¿Cómo me inscribo en una vacante?</summary>
            <p className="mt-2 mb-0">En la pestaña Inicio o Guardadas, pulsa "Inscribirme" en la vacante que te interese.</p>
          </details>
          <details className="mb-2">
            <summary>¿Dónde veo el estado de mis candidaturas?</summary>
            <p className="mt-2 mb-0">En la pestaña Mis Candidaturas puedes ver si están pendientes, aceptadas o rechazadas.</p>
          </details>
          <details>
            <summary>¿Cómo subo o cambio mi CV?</summary>
            <p className="mt-2 mb-0">Abre tu perfil desde la parte superior derecha y usa la sección de CV para subirlo o reemplazarlo.</p>
          </details>
        </article>

        <article className="role-list-item" style={{ display: 'block' }}>
          <h3 className="mb-2">Contacto</h3>
          <p className="mb-2">Si tienes cualquier incidencia, escríbenos.</p>
          <ul className="mb-3">
            <li>Email: soporte@dualconnect.es</li>
            <li>Horario: Lunes a Viernes, 09:00 - 18:00</li>
          </ul>
          <a
            className="btn btn-primary btn-sm"
            href="mailto:soporte@dualconnect.es?subject=Soporte%20DualConnect%20Alumno"
          >
            Contactar soporte
          </a>
        </article>
      </div>
    </section>
  )
}

export default AlumnoAyudaSoportePanel
