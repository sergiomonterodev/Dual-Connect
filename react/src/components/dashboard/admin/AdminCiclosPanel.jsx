import { useState } from 'react'

function AdminCiclosPanel({ loading, ciclos, onCreateCiclo, onUpdateCiclo }) {
  const [showForm, setShowForm] = useState(false)
  const [newNombre, setNewNombre] = useState('')
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editNombre, setEditNombre] = useState('')
  const [editActivo, setEditActivo] = useState(true)
  const [saving, setSaving] = useState(false)

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      setCreating(true)
      await onCreateCiclo({ nombre: newNombre })
      setNewNombre('')
      setShowForm(false)
    } finally {
      setCreating(false)
    }
  }

  const startEditing = (ciclo) => {
    setEditingId(ciclo.id_ciclo)
    setEditNombre(ciclo.nombre)
    setEditActivo(ciclo.activo)
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      await onUpdateCiclo(editingId, { nombre: editNombre, activo: editActivo })
      setEditingId(null)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Ciclos Formativos</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm((p) => !p)}>
          {showForm ? 'Cancelar' : 'Nuevo ciclo'}
        </button>
      </div>

      {showForm && (
        <form className="empresa-vacancy-form" onSubmit={handleCreate} style={{ marginBottom: '16px' }}>
          <label>
            Nombre del ciclo
            <input
              type="text"
              className="form-control form-control-sm"
              value={newNombre}
              onChange={(e) => setNewNombre(e.target.value)}
              required
            />
          </label>
          <div className="role-panel__form-actions">
            <button type="submit" className="btn btn-success btn-sm" disabled={creating}>
              {creating ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => { setShowForm(false); setNewNombre('') }} disabled={creating}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando ciclos...</p>
      ) : ciclos.length === 0 ? (
        <p className="text-muted fst-italic py-2">No hay ciclos registrados.</p>
      ) : (
        <div className="role-list">
          {ciclos.map((ciclo) => (
            <article className="role-list-item" key={ciclo.id_ciclo}>
              {editingId === ciclo.id_ciclo ? (
                <form className="empresa-vacancy-form" style={{ width: '100%' }} onSubmit={handleEdit}>
                  <label>
                    Nombre
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={editNombre}
                      onChange={(e) => setEditNombre(e.target.value)}
                      required
                    />
                  </label>
                  <div className="form-check mt-1">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`activo-${ciclo.id_ciclo}`}
                      checked={editActivo}
                      onChange={(e) => setEditActivo(e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor={`activo-${ciclo.id_ciclo}`}>
                      Ciclo activo
                    </label>
                  </div>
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
                    <h3>{ciclo.nombre}</h3>
                    <p>
                      <span className={`badge ${ciclo.activo ? 'bg-success' : 'bg-secondary'}`}>
                        {ciclo.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </p>
                  </div>
                  <div className="role-list-item__actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => startEditing(ciclo)}>
                      Editar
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

export default AdminCiclosPanel
