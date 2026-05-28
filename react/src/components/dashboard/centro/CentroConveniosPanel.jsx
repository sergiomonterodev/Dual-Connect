import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const EMPTY_FORM = { id_empresa: '', fecha_inicio: '', estado: 'Activo' }

function CentroConveniosPanel({ loading, convenios, empresasDisponibles, onLoadEmpresasDisponibles, onCreateConvenio, onDeleteConvenio, planInfo }) {
  const navigate = useNavigate()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [creating, setCreating] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const limite = planInfo?.limites?.convenios ?? null
  const uso = planInfo?.uso?.convenios ?? convenios.length
  const limitAlcanzado = limite !== null && uso >= limite

  const handleOpenForm = async () => {
    setShowForm(true)
    await onLoadEmpresasDisponibles()
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setCreating(true)
      await onCreateConvenio({ ...formData, id_empresa: Number(formData.id_empresa) })
      setFormData(EMPTY_FORM)
      setShowForm(false)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    await onDeleteConvenio(id)
    setConfirmDeleteId(null)
  }

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Convenios con Empresas</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {limite !== null && (
            <span className="text-muted small">{uso} / {limite}</span>
          )}
          {!showForm && (
            limitAlcanzado ? (
              <button type="button" className="btn btn-warning btn-sm" onClick={() => navigate('/planes?scope=centro')}>
                Actualiza tu plan
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenForm}>
                Nuevo convenio
              </button>
            )
          )}
        </div>
      </div>

      {limitAlcanzado && !showForm && (
        <div className="alert alert-warning py-2 mb-2">
          Has alcanzado el límite de <strong>{limite} convenios</strong> de tu plan.
        </div>
      )}

      {showForm && (
        <form className="empresa-vacancy-form" onSubmit={handleSubmit} style={{ marginBottom: '16px' }}>
          <label>
            Empresa
            <select name="id_empresa" className="form-select form-select-sm" value={formData.id_empresa} onChange={handleChange} required>
              <option value="">Selecciona una empresa...</option>
              {empresasDisponibles.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre} — {e.sector} ({e.municipio})
                </option>
              ))}
            </select>
          </label>
          <div className="empresa-vacancy-form__row">
            <label>
              Fecha de inicio
              <input name="fecha_inicio" type="date" className="form-control form-control-sm" value={formData.fecha_inicio} onChange={handleChange} required />
            </label>
            <label>
              Estado
              <select name="estado" className="form-select form-select-sm" value={formData.estado} onChange={handleChange} required>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </label>
          </div>
          <div className="role-panel__form-actions">
            <button type="submit" className="btn btn-success btn-sm" disabled={creating}>
              {creating ? 'Guardando...' : 'Crear convenio'}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => { setShowForm(false); setFormData(EMPTY_FORM) }}
              disabled={creating}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando convenios...</p>
      ) : convenios.length === 0 && !showForm ? (
        <p className="text-muted fst-italic py-2">Este centro aún no tiene convenios registrados.</p>
      ) : (
        <div className="role-list">
          {convenios.map((convenio) => (
            <article className="role-list-item" key={convenio.id}>
              <div>
                <h3>{convenio.empresa}</h3>
                <p>
                  {convenio.sector} · {convenio.municipio}
                </p>
                <p>
                  Desde {convenio.fecha_inicio} · {convenio.alumnos_en_practicas} alumno{convenio.alumnos_en_practicas !== 1 ? 's' : ''} en prácticas
                </p>
              </div>
              <div className="role-list-item__actions">
                <span className={`badge ${convenio.estado === 'Activo' ? 'text-bg-success' : 'text-bg-secondary'}`}>
                  {convenio.estado}
                </span>
                {confirmDeleteId === convenio.id ? (
                  <>
                    <span className="text-muted small">¿Confirmar?</span>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(convenio.id)}>
                      Sí, eliminar
                    </button>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setConfirmDeleteId(null)}>
                      Cancelar
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmDeleteId(convenio.id)}>
                    Eliminar
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default CentroConveniosPanel
