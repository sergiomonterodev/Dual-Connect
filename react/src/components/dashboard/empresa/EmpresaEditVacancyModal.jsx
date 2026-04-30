import EmpresaVacancyForm from './EmpresaVacancyForm'

function EmpresaEditVacancyModal({
  isOpen,
  updatingVacancy,
  formData,
  ciclosEmpresa,
  onChange,
  onSubmit,
  onClose,
}) {
  if (!isOpen) {
    return null
  }

  return (
    <div
      className="empresa-modal-backdrop"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="empresa-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="empresa-modal-edit-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="empresa-modal__header">
          <h2 id="empresa-modal-edit-title">Editar vacante</h2>
          <button
            type="button"
            className="empresa-modal__close"
            onClick={onClose}
            aria-label="Cerrar"
          >
            x
          </button>
        </header>

        <EmpresaVacancyForm
          formData={formData}
          ciclosEmpresa={ciclosEmpresa}
          onChange={onChange}
          onSubmit={onSubmit}
          submitLabel={updatingVacancy ? 'Guardando...' : 'Guardar cambios'}
          disabled={updatingVacancy}
        />

        <div className="empresa-modal__actions">
          <button
            type="button"
            className="empresa-cta empresa-cta--red"
            onClick={onClose}
            disabled={updatingVacancy}
          >
            Cancelar
          </button>
        </div>
      </section>
    </div>
  )
}

export default EmpresaEditVacancyModal