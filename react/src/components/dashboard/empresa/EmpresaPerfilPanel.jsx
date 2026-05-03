import { useState } from 'react'

function EmpresaPerfilPanel({ perfil, onUpdatePerfil }) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    sector: '',
    municipio: '',
    direccion: '',
    telefono: '',
    email: '',
  })
  const [saving, setSaving] = useState(false)

  const startEditing = () => {
    setFormData({
      nombre: perfil?.nombre || '',
      sector: perfil?.sector || '',
      municipio: perfil?.municipio || '',
      direccion: perfil?.direccion || '',
      telefono: perfil?.telefono || '',
      email: perfil?.email || '',
    })
    setIsEditing(true)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      await onUpdatePerfil(formData)
      setIsEditing(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Perfil de Empresa</h2>
        {!isEditing && (
          <button type="button" className="empresa-cta empresa-cta--blue" onClick={startEditing}>
            Editar perfil
          </button>
        )}
      </div>

      {!isEditing ? (
        <div className="role-profile-grid role-profile-grid--empresa">
          <article className="role-profile-item"><span>Nombre</span><strong>{perfil?.nombre || '-'}</strong></article>
          <article className="role-profile-item"><span>CIF</span><strong>{perfil?.cif || '-'}</strong></article>
          <article className="role-profile-item"><span>Sector</span><strong>{perfil?.sector || '-'}</strong></article>
          <article className="role-profile-item"><span>Municipio</span><strong>{perfil?.municipio || '-'}</strong></article>
          <article className="role-profile-item"><span>Dirección</span><strong>{perfil?.direccion || '-'}</strong></article>
          <article className="role-profile-item"><span>Teléfono</span><strong>{perfil?.telefono || '-'}</strong></article>
          <article className="role-profile-item"><span>Email</span><strong>{perfil?.email || '-'}</strong></article>
        </div>
      ) : (
        <form className="empresa-vacancy-form" onSubmit={handleSubmit}>
          <div className="empresa-vacancy-form__row">
            <label>
              Nombre
              <input name="nombre" type="text" value={formData.nombre} onChange={handleChange} required />
            </label>
            <label>
              Sector
              <input name="sector" type="text" value={formData.sector} onChange={handleChange} required />
            </label>
          </div>
          <div className="empresa-vacancy-form__row">
            <label>
              Municipio
              <input name="municipio" type="text" value={formData.municipio} onChange={handleChange} required />
            </label>
            <label>
              Dirección
              <input name="direccion" type="text" value={formData.direccion} onChange={handleChange} required />
            </label>
          </div>
          <div className="empresa-vacancy-form__row">
            <label>
              Teléfono
              <input name="telefono" type="tel" value={formData.telefono} onChange={handleChange} required pattern="[0-9]{9}" title="9 dígitos" />
            </label>
            <label>
              Email de contacto
              <input name="email" type="email" value={formData.email} onChange={handleChange} required />
            </label>
          </div>
          <div className="role-panel__form-actions">
            <button type="submit" className="empresa-cta empresa-cta--green" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button type="button" className="empresa-cta empresa-cta--ghost" onClick={() => setIsEditing(false)} disabled={saving}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default EmpresaPerfilPanel
