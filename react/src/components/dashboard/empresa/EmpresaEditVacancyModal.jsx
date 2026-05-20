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
        <div className="modal-header border-bottom pb-3 mb-3">
          <h2 id="empresa-modal-edit-title" className="modal-title h5 mb-0">Editar vacante</h2>
          <button
            type="button"
            className="btn-close"
            onClick={onClose}
            aria-label="Cerrar"
          />
        </div>

        <div className="modal-body px-0 py-0">
          <EmpresaVacancyForm
            formData={formData}
            ciclosEmpresa={ciclosEmpresa}
            onChange={onChange}
            onSubmit={onSubmit}
            submitLabel={updatingVacancy ? 'Guardando...' : 'Guardar cambios'}
            disabled={updatingVacancy}
          />
        </div>
      </section>
    </div>
  )
}

export default EmpresaEditVacancyModal
