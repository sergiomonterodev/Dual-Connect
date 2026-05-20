function EmpresaConfirmModal({ isOpen, title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', onConfirm, onCancel, danger = false }) {
  if (!isOpen) return null

  return (
    <div className="empresa-modal-backdrop" onClick={onCancel}>
      <div className="empresa-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header border-bottom pb-3 mb-3">
          <h2 className="modal-title h5 mb-0">{title}</h2>
          <button type="button" className="btn-close" onClick={onCancel} aria-label="Cerrar" />
        </div>

        <div className="modal-body px-0 py-0">
          <p className="text-secondary mb-0" style={{ fontSize: '14px', lineHeight: '1.6' }}>{message}</p>
        </div>

        <div className="modal-footer border-top pt-3 mt-3 px-0 d-flex gap-2 justify-content-end">
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EmpresaConfirmModal
