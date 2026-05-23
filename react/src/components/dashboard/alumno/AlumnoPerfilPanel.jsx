import { useState } from 'react'
import api from '../../../services/api'
import lapizIcon from '../../../assets/lapiz.png'

function initialsFromPerfil(perfil) {
  const fullName = [perfil?.nombre, perfil?.apellidos].filter(Boolean).join(' ').trim()

  if (!fullName) {
    return 'AL'
  }

  return fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || '')
    .join('')
}

function AlumnoPerfilPanel({ perfil, onUpdatePerfil }) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    email: '',
    curso: '',
    disponibilidad: '',
    municipio: '',
  })
  const [saving, setSaving] = useState(false)
  const [cvSubido, setCvSubido] = useState(false)
  const [fotoUrl, setFotoUrl] = useState(perfil?.foto_url || null)

  const startEditing = () => {
    setFormData({
      nombre: perfil?.nombre || '',
      apellidos: perfil?.apellidos || '',
      email: perfil?.email || '',
      curso: perfil?.curso || '',
      disponibilidad: perfil?.disponibilidad || '',
      municipio: perfil?.municipio || '',
    })
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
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

  const handleFotoChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('foto', file)
    try {
      const res = await api.post('/alumno/perfil/foto', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setFotoUrl(res.data.foto_url)
    } catch {}
    e.target.value = ''
  }

  const handleCvChange = (e) => {
    if (e.target.files[0]) {
      setCvSubido(true)
      e.target.value = ''
    }
  }

  const profileInitials = initialsFromPerfil(perfil)

  return (
    <section className="role-panel">

      {!isEditing ? (
        <>
          <article className="alumno-profile-card">
              <label className="alumno-profile-photo-edit" aria-label={fotoUrl ? 'Cambiar foto de perfil' : 'Subir foto de perfil'}>
                <span className="alumno-profile-photo-edit__media">
                  {fotoUrl ? (
                    <img src={fotoUrl} alt="Foto de perfil" className="role-panel__avatar-img" />
                  ) : (
                    <div className="role-panel__avatar-placeholder">{profileInitials}</div>
                  )}
                  <span className="alumno-profile-photo-edit__hover" aria-hidden="true" />
                </span>
                <span className="alumno-profile-photo-edit__badge" aria-hidden="true">
                </span>
                <span className="alumno-profile-photo-edit__center-icon" aria-hidden="true">
                  <img src={lapizIcon} alt="" className="alumno-profile-photo-edit__center-icon-image" />
                </span>
                <input type="file" accept=".jpg,.jpeg,.png,.webp" style={{ display: 'none' }} onChange={handleFotoChange} />
              </label>

            <div className="alumno-profile-card__body">
              <span className="alumno-profile-card__eyebrow">Perfil academico</span>
              <h3>{[perfil?.nombre, perfil?.apellidos].filter(Boolean).join(' ') || 'Alumno sin nombre'}</h3>
              <p>{perfil?.ciclo || '-'} · {perfil?.curso || '-'}</p>
              <div className="alumno-profile-card__meta">
                <span>{perfil?.sexo || 'Sin especificar'}</span>
                <span>{perfil?.centro || '-'}</span>
              </div>
            </div>
          </article>

          <div className="role-profile-grid">
            <article className="role-profile-item"><span>Nombre</span><strong>{perfil?.nombre || '-'}</strong></article>
            <article className="role-profile-item"><span>Apellidos</span><strong>{perfil?.apellidos || '-'}</strong></article>
            <article className="role-profile-item"><span>Email</span><strong>{perfil?.email || '-'}</strong></article>
            <article className="role-profile-item"><span>DNI</span><strong>{perfil?.dni || '-'}</strong></article>
            <article className="role-profile-item"><span>Sexo</span><strong>{perfil?.sexo || '-'}</strong></article>
            <article className="role-profile-item"><span>Centro</span><strong>{perfil?.centro || '-'}</strong></article>
            <article className="role-profile-item"><span>Ciclo</span><strong>{perfil?.ciclo || '-'}</strong></article>
            <article className="role-profile-item"><span>Curso</span><strong>{perfil?.curso || '-'}</strong></article>
            <article className="role-profile-item"><span>Disponibilidad</span><strong>{perfil?.disponibilidad || '-'}</strong></article>
            <article className="role-profile-item"><span>Municipio</span><strong>{perfil?.municipio || '-'}</strong></article>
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
              Apellidos
              <input name="apellidos" type="text" className="form-control form-control-sm" value={formData.apellidos} onChange={handleChange} required />
            </label>
            <label>
              Email
              <input name="email" type="email" className="form-control form-control-sm" value={formData.email} onChange={handleChange} required />
            </label>
          </div>

          <div className="empresa-vacancy-form__row">
            <label>
              Curso
              <input name="curso" type="text" className="form-control form-control-sm" value={formData.curso} onChange={handleChange} required />
            </label>
            <label>
              Disponibilidad
              <select name="disponibilidad" className="form-select form-select-sm" value={formData.disponibilidad} onChange={handleChange} required>
                <option value="">Selecciona disponibilidad</option>
                <option value="Jornada Completa">Jornada Completa</option>
                <option value="Media Jornada Mañana">Media Jornada Mañana</option>
                <option value="Media Jornada Tarde">Media Jornada Tarde</option>
                <option value="Flexible">Flexible</option>
                <option value="Sin especificar">Sin especificar</option>
              </select>
            </label>
            <label>
              Municipio
              <input name="municipio" type="text" className="form-control form-control-sm" value={formData.municipio} onChange={handleChange} required />
            </label>
          </div>

          <div className="role-panel__form-actions">
            <button type="submit" className="btn btn-success btn-sm" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={cancelEditing} disabled={saving}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="role-panel__divider">
        <h3>Curriculum Vitae</h3>
        {cvSubido ? (
          <div className="role-panel__cv-row">
            <span className="role-panel__cv-success">✓ Curriculum subido correctamente</span>
            <label className="btn btn-outline-secondary btn-sm">
              Subir otro CV
              <input type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }} onChange={handleCvChange} />
            </label>
          </div>
        ) : (
          <div className="role-panel__cv-row">
            <p className="role-panel__cv-empty">No hay CV subido.</p>
            <label className="btn btn-primary btn-sm">
              Subir CV
              <input type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }} onChange={handleCvChange} />
            </label>
          </div>
        )}
      </div>
    </section>
  )
}

export default AlumnoPerfilPanel
