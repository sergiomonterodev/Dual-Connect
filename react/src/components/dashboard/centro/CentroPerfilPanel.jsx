import { useState } from 'react'
import api from '../../../services/api'

function initialsFromName(name) {
  if (!name) return 'CE'
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((chunk) => chunk[0]?.toUpperCase() || '').join('')
}

function CentroPerfilPanel({ perfil, onUpdatePerfil }) {
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [fotoUrl, setFotoUrl] = useState(perfil?.foto_url || null)

  const handleFotoChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('foto', file)
    try {
      const res = await api.post('/centro/perfil/foto', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setFotoUrl(res.data.foto_url)
    } catch {}
    e.target.value = ''
  }
  const [formData, setFormData] = useState({
    nombre: '',
    codigo_centro: '',
    municipio: '',
    direccion: '',
    telefono: '',
    email: '',
  })

  const startEditing = () => {
    setFormData({
      nombre: perfil?.nombre || '',
      codigo_centro: perfil?.codigo_centro || '',
      municipio: perfil?.municipio || '',
      direccion: perfil?.direccion || '',
      telefono: perfil?.telefono || '',
      email: perfil?.email || '',
    })
    setIsEditing(true)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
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
        <h2>Perfil de Centro</h2>
        {!isEditing && (
          <button type="button" className="btn btn-primary btn-sm" onClick={startEditing}>
            Editar perfil
          </button>
        )}
      </div>

      {!isEditing ? (
        <>
          <div className="role-panel__avatar-section">
            {fotoUrl ? (
              <img src={fotoUrl} alt="Foto de perfil" className="role-panel__avatar-img" />
            ) : (
              <div className="role-panel__avatar-placeholder">{initialsFromName(perfil?.nombre)}</div>
            )}
            <label className="btn btn-outline-secondary btn-sm">
              {fotoUrl ? 'Cambiar foto' : 'Subir foto de perfil'}
              <input type="file" accept=".jpg,.jpeg,.png,.webp" style={{ display: 'none' }} onChange={handleFotoChange} />
            </label>
          </div>
          <div className="role-profile-grid role-profile-grid--empresa">
          <article className="role-profile-item"><span>Nombre</span><strong>{perfil?.nombre || '-'}</strong></article>
          <article className="role-profile-item"><span>Código</span><strong>{perfil?.codigo_centro || '-'}</strong></article>
          <article className="role-profile-item"><span>Municipio</span><strong>{perfil?.municipio || '-'}</strong></article>
          <article className="role-profile-item"><span>Dirección</span><strong>{perfil?.direccion || '-'}</strong></article>
          <article className="role-profile-item"><span>Teléfono</span><strong>{perfil?.telefono || '-'}</strong></article>
          <article className="role-profile-item"><span>Email</span><strong>{perfil?.email || '-'}</strong></article>
        </div>
        </>
      ) : (
        <form className="empresa-vacancy-form" onSubmit={handleSubmit}>
          <div className="empresa-vacancy-form__row">
            <label>
              Nombre
              <input name="nombre" type="text" className="form-control form-control-sm" value={formData.nombre} onChange={handleChange} required />
            </label>
            <label>
              Código
              <input name="codigo_centro" type="text" className="form-control form-control-sm" value={formData.codigo_centro} onChange={handleChange} required />
            </label>
          </div>

          <div className="empresa-vacancy-form__row">
            <label>
              Municipio
              <input name="municipio" type="text" className="form-control form-control-sm" value={formData.municipio} onChange={handleChange} required />
            </label>
            <label>
              Dirección
              <input name="direccion" type="text" className="form-control form-control-sm" value={formData.direccion} onChange={handleChange} required />
            </label>
          </div>

          <div className="empresa-vacancy-form__row">
            <label>
              Teléfono
              <input name="telefono" type="tel" className="form-control form-control-sm" value={formData.telefono} onChange={handleChange} required />
            </label>
            <label>
              Email
              <input name="email" type="email" className="form-control form-control-sm" value={formData.email} onChange={handleChange} required />
            </label>
          </div>

          <div className="role-panel__form-actions">
            <button type="submit" className="btn btn-success btn-sm" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setIsEditing(false)} disabled={saving}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export default CentroPerfilPanel
