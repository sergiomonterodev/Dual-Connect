function EmpresaAyudaSoportePanel() {
  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Ayuda y soporte</h2>
      </div>

      <div className="d-grid gap-3">
        <article className="role-list-item" style={{ display: 'block' }}>
          <h3 className="mb-2">Preguntas frecuentes</h3>
          <details className="mb-2">
            <summary>¿Cómo cierro una vacante manualmente?</summary>
            <p className="mt-2 mb-0">Desde la pestaña Inicio, usa el botón Cerrar vacante en la tarjeta de la oferta activa.</p>
          </details>
          <details className="mb-2">
            <summary>¿Por qué no puedo evaluar candidatos?</summary>
            <p className="mt-2 mb-0">La evaluación está disponible en planes Growth o superiores. Puedes mejorar el plan desde tu perfil.</p>
          </details>
          <details>
            <summary>¿Cómo actualizo los datos de mi empresa?</summary>
            <p className="mt-2 mb-0">Abre tu perfil desde la parte superior derecha y edita los campos de la empresa.</p>
          </details>
        </article>

        <article className="role-list-item" style={{ display: 'block' }}>
          <h3 className="mb-2">Contacto</h3>
          <p className="mb-2">Si necesitas ayuda, escríbenos y te responderemos lo antes posible.</p>
          <ul className="mb-3">
            <li>Email: soporte@dualconnect.es</li>
            <li>Horario: Lunes a Viernes, 09:00 - 18:00</li>
          </ul>
          <a
            className="btn btn-primary btn-sm"
            href="mailto:soporte@dualconnect.es?subject=Soporte%20DualConnect%20Empresa"
          >
            Contactar soporte
          </a>
        </article>
      </div>
    </section>
  )
}

export default EmpresaAyudaSoportePanel
