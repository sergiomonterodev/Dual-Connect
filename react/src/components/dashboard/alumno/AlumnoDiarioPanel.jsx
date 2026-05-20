import { useState } from 'react'

const EMPTY_FORM = { titulo: '', fecha: '', horas: '', contenido: '' }

function AlumnoDiarioPanel({ loading, entradas, onCrearEntrada, onUpdateEntrada, onDeleteEntrada, formatDate }) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createData, setCreateData] = useState(EMPTY_FORM)
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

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

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Diario de Prácticas</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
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
        <form className="empresa-vacancy-form" onSubmit={handleCreateSubmit} style={{ marginBottom: '16px' }}>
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
        <p className="text-muted fst-italic py-2">Cargando entradas...</p>
      ) : entradas.length === 0 && !showCreateForm ? (
        <p className="text-muted fst-italic py-2">Aún no has añadido ninguna entrada al diario.</p>
      ) : (
        <div className="role-list">
          {entradas.map((entrada) => (
            <article className="role-list-item" key={entrada.id}>
              {editingId === entrada.id ? (
                <form className="empresa-vacancy-form" style={{ width: '100%' }} onSubmit={handleEditSubmit}>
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
                  <div className="role-panel__form-actions">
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
                  <div>
                    <h3>{entrada.titulo}</h3>
                    <p>
                      {formatDate(entrada.fecha)}
                      {entrada.horas ? ` · ${entrada.horas}h` : ''}
                    </p>
                    {expandedId === entrada.id && (
                      <p style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>{entrada.contenido}</p>
                    )}
                  </div>
                  <div className="role-list-item__actions">
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm w-100"
                      onClick={() => toggleExpand(entrada.id)}
                    >
                      {expandedId === entrada.id ? 'Ocultar' : 'Ver contenido'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => startEditing(entrada)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onDeleteEntrada(entrada.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default AlumnoDiarioPanel
