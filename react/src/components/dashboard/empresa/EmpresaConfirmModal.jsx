function EmpresaConfirmModal({ isOpen, title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', onConfirm, onCancel, danger = false }) {
  if (!isOpen) return null

  return (
    <div className="empresa-modal-backdrop" onClick={onCancel}>
      <div className="empresa-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
        <div className="empresa-modal__header">
          <h2>{title}</h2>
          <button type="button" className="empresa-modal__close" onClick={onCancel}>✕</button>
        </div>

        <p style={{ margin: '0 0 20px', color: '#4a5568', fontSize: '14px', lineHeight: '1.6' }}>{message}</p>

        <div className="empresa-modal__actions">
          <button type="button" className="empresa-cta empresa-cta--ghost" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={`empresa-cta ${danger ? 'empresa-cta--red' : 'empresa-cta--blue'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EmpresaConfirmModal
