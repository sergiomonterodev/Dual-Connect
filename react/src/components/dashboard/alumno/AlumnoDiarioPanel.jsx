import { useState } from 'react'
import lapizIcon from '../../../assets/lapiz.png'
import papeleraIcon from '../../../assets/papelera.png'

const EMPTY_FORM = { titulo: '', fecha: '', horas: '', contenido: '' }

function AlumnoDiarioPanel({ loading, entradas, onCrearEntrada, onUpdateEntrada, onDeleteEntrada, formatDate }) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createData, setCreateData] = useState(EMPTY_FORM)
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteConfirmEntry, setDeleteConfirmEntry] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [expandedId, setExpandedId] = useState(null)

  const handleCreateChange = (e) => {
    const { name, value } = e.target
    setCreateData((current) => ({ ...current, [name]: value }))
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    try {
      setCreating(true)
      await onCrearEntrada({
        titulo: createData.titulo,
        contenido: createData.contenido,
        fecha: createData.fecha,
        horas: createData.horas || null,
      })
      setCreateData(EMPTY_FORM)
      setShowCreateForm(false)
    } finally {
      setCreating(false)
    }
  }

  const startEditing = (entrada) => {
    setEditingId(entrada.id)
    setEditData({
      titulo: entrada.titulo,
      fecha: entrada.fecha,
      horas: entrada.horas ?? '',
      contenido: entrada.contenido,
    })
    setExpandedId(null)
  }

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditData((current) => ({ ...current, [name]: value }))
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      await onUpdateEntrada(editingId, {
        titulo: editData.titulo,
        contenido: editData.contenido,
        fecha: editData.fecha,
        horas: editData.horas || null,
      })
      setEditingId(null)
    } finally {
      setSaving(false)
    }
  }

  const exportarPDF = () => {
    alert('Generando PDF del diario de prácticas...')
  }

  const toggleExpand = (id) => {
    setExpandedId((current) => (current === id ? null : id))
  }

  const handleRequestDelete = (entrada) => {
    if (deleting) {
      return
    }

    setDeleteConfirmEntry(entrada)
  }

  const handleCloseDeleteConfirm = () => {
    if (deleting) {
      return
    }

    setDeleteConfirmEntry(null)
  }

  const handleConfirmDelete = async () => {
    if (!deleteConfirmEntry || deleting) {
      return
    }

    try {
      setDeleting(true)
      await onDeleteEntrada(deleteConfirmEntry.id)
      if (expandedId === deleteConfirmEntry.id) {
        setExpandedId(null)
      }
      setDeleteConfirmEntry(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="role-panel alumno-diario">
      <div className="role-panel__header">
        <h2>Diario de Prácticas</h2>
        <div className="alumno-diario__header-actions">
          {entradas.length > 0 && (
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={exportarPDF}>
              Exportar PDF
            </button>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowCreateForm((prev) => !prev)}>
            {showCreateForm ? 'Cancelar' : 'Nueva entrada'}
          </button>
        </div>
      </div>

      {showCreateForm && (
        <form className="empresa-vacancy-form alumno-diario__form alumno-diario__form--create" onSubmit={handleCreateSubmit}>
          <label>
            Título
            <input name="titulo" type="text" className="form-control form-control-sm" value={createData.titulo} onChange={handleCreateChange} required />
          </label>
          <div className="empresa-vacancy-form__row">
            <label>
              Fecha
              <input name="fecha" type="date" className="form-control form-control-sm" value={createData.fecha} onChange={handleCreateChange} required />
            </label>
            <label>
              Horas trabajadas (opcional)
              <input name="horas" type="number" min="1" max="24" className="form-control form-control-sm" value={createData.horas} onChange={handleCreateChange} />
            </label>
          </div>
          <label>
            Descripción
            <textarea name="contenido" rows={4} className="form-control form-control-sm" value={createData.contenido} onChange={handleCreateChange} required />
          </label>
          <div className="role-panel__form-actions">
            <button type="submit" className="btn btn-success btn-sm" disabled={creating}>
              {creating ? 'Guardando...' : 'Guardar entrada'}
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => { setShowCreateForm(false); setCreateData(EMPTY_FORM) }} disabled={creating}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-muted fst-italic py-2 alumno-diario__loading">Cargando entradas...</p>
      ) : entradas.length === 0 && !showCreateForm ? (
        <p className="text-muted fst-italic py-2 alumno-diario__empty">Aún no has añadido ninguna entrada al diario.</p>
      ) : (
        <div className="role-list alumno-diario__list">
          {entradas.map((entrada, index) => (
            <article
              className={`role-list-item alumno-diario__entry ${expandedId === entrada.id ? 'alumno-diario__entry--expanded' : ''}`}
              key={entrada.id}
              style={{ '--diario-index': index }}
            >
              {editingId === entrada.id ? (
                <form className="empresa-vacancy-form alumno-diario__form alumno-diario__form--edit" onSubmit={handleEditSubmit}>
                  <p className="alumno-diario__edit-label">Editando entrada</p>
                  <label>
                    Título
                    <input name="titulo" type="text" className="form-control form-control-sm" value={editData.titulo} onChange={handleEditChange} required />
                  </label>
                  <div className="empresa-vacancy-form__row">
                    <label>
                      Fecha
                      <input name="fecha" type="date" className="form-control form-control-sm" value={editData.fecha} onChange={handleEditChange} required />
                    </label>
                    <label>
                      Horas trabajadas (opcional)
                      <input name="horas" type="number" min="1" max="24" className="form-control form-control-sm" value={editData.horas} onChange={handleEditChange} />
                    </label>
                  </div>
                  <label>
                    Descripción
                    <textarea name="contenido" rows={4} className="form-control form-control-sm" value={editData.contenido} onChange={handleEditChange} required />
                  </label>
                  <div className="role-panel__form-actions alumno-diario__form-actions">
                    <button type="submit" className="btn btn-success btn-sm" disabled={saving}>
                      {saving ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setEditingId(null)} disabled={saving}>
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="alumno-diario__entry-main">
                    <h3>{entrada.titulo}</h3>
                    <p className="alumno-diario__entry-meta">
                      {formatDate(entrada.fecha)}
                      {entrada.horas ? ` · ${entrada.horas}h` : ''}
                    </p>
                    {expandedId === entrada.id && (
                      <p className="alumno-diario__entry-content">{entrada.contenido}</p>
                    )}
                  </div>
                  <div className="role-list-item__actions">
                    <div className="alumno-diario__icon-actions">
                      <button
                        type="button"
                        className="alumno-diario__icon-btn alumno-diario__icon-btn--edit"
                        onClick={() => startEditing(entrada)}
                        disabled={deleting}
                        aria-label="Editar entrada"
                        title="Editar"
                      >
                        <img src={lapizIcon} alt="" className="alumno-diario__icon-btn-image" />
                      </button>
                      <button
                        type="button"
                        className="alumno-diario__icon-btn alumno-diario__icon-btn--delete"
                        onClick={() => handleRequestDelete(entrada)}
                        disabled={deleting}
                        aria-label="Eliminar entrada"
                        title="Eliminar"
                      >
                        <img src={papeleraIcon} alt="" className="alumno-diario__icon-btn-image" />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm alumno-diario__toggle-btn"
                      onClick={() => toggleExpand(entrada.id)}
                    >
                      {expandedId === entrada.id ? 'Ocultar' : 'Ver contenido'}
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}

      {deleteConfirmEntry && (
        <div className="alumno-profile-cv-confirm-backdrop" onClick={handleCloseDeleteConfirm}>
          <div className="empresa-modal alumno-profile-cv-confirm" onClick={(event) => event.stopPropagation()}>
            <div className="empresa-modal__header">
              <h2>Eliminar entrada</h2>
            </div>
            <p className="alumno-profile-cv-confirm__text">
              ¿Seguro que quieres eliminar la entrada "{deleteConfirmEntry.titulo}"? Esta acción no se puede deshacer.
            </p>
            <div className="empresa-modal__actions">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleCloseDeleteConfirm}
                disabled={deleting}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default AlumnoDiarioPanel
