import { useState } from 'react'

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

  const handleCvChange = (e) => {
    if (e.target.files[0]) {
      setCvSubido(true)
      e.target.value = ''
    }
  }

  const profileInitials = initialsFromPerfil(perfil)

  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Tu Perfil</h2>
        {!isEditing && (
          <button type="button" className="empresa-cta empresa-cta--blue" onClick={startEditing}>
            Editar perfil
          </button>
        )}
      </div>

      {!isEditing ? (
        <>
          <article className="alumno-profile-card">
            {perfil?.foto_url ? (
              <img
                className="alumno-profile-card__photo"
                src={perfil.foto_url}
                alt={`Foto de perfil de ${perfil?.nombre || 'alumno'}`}
              />
            ) : (
              <div className="alumno-profile-card__photo alumno-profile-card__photo--placeholder" aria-hidden="true">
                {profileInitials}
              </div>
            )}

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
              <input name="nombre" type="text" value={formData.nombre} onChange={handleChange} required />
            </label>
            <label>
              Apellidos
              <input name="apellidos" type="text" value={formData.apellidos} onChange={handleChange} required />
            </label>
            <label>
              Email
              <input name="email" type="email" value={formData.email} onChange={handleChange} required />
            </label>
          </div>

          <div className="empresa-vacancy-form__row">
            <label>
              Curso
              <input name="curso" type="text" value={formData.curso} onChange={handleChange} required />
            </label>
            <label>
              Disponibilidad
              <select name="disponibilidad" value={formData.disponibilidad} onChange={handleChange} required>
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
              <input name="municipio" type="text" value={formData.municipio} onChange={handleChange} required />
            </label>
          </div>

          <div className="role-panel__form-actions">
            <button type="submit" className="empresa-cta empresa-cta--green" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button type="button" className="empresa-cta empresa-cta--ghost" onClick={cancelEditing} disabled={saving}>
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
            <label className="empresa-cta empresa-cta--ghost">
              Subir otro CV
              <input type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }} onChange={handleCvChange} />
            </label>
          </div>
        ) : (
          <div className="role-panel__cv-row">
            <p className="role-panel__cv-empty">No hay CV subido.</p>
            <label className="empresa-cta empresa-cta--blue">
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
