import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react'
import api from '../../../services/api'
import lapizIcon from '../../../assets/lapiz.png'

function initialsFromName(name) {
  if (!name) return 'CE'
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((chunk) => chunk[0]?.toUpperCase() || '').join('')
}

function normalizeFormData(perfil) {
  return {
    nombre: perfil?.nombre || '',
    codigo_centro: perfil?.codigo_centro || '',
    municipio: perfil?.municipio || '',
    direccion: perfil?.direccion || '',
    telefono: perfil?.telefono || '',
    email: perfil?.email || '',
  }
}

function CentroPerfilPanel({ perfil, onUpdatePerfil }, ref) {
  const [formData, setFormData] = useState(normalizeFormData(perfil))
  const [editingFields, setEditingFields] = useState({})
  const [saving, setSaving] = useState(false)
  const [fotoUrl, setFotoUrl] = useState(perfil?.foto_url || null)
  const [pendingFotoFile, setPendingFotoFile] = useState(null)
  const [pendingFotoPreviewUrl, setPendingFotoPreviewUrl] = useState(null)

  useEffect(() => {
    return () => {
      if (pendingFotoPreviewUrl) {
        URL.revokeObjectURL(pendingFotoPreviewUrl)
      }
    }
  }, [pendingFotoPreviewUrl])

  useEffect(() => {
    const nextFotoUrl = perfil?.foto_url || null
    setFotoUrl(nextFotoUrl)
    setPendingFotoFile(null)
    setPendingFotoPreviewUrl(null)
    setFormData(normalizeFormData(perfil))
    setEditingFields({})
  }, [perfil])

  useEffect(() => {
    const handleOutsidePointerDown = (event) => {
      const hasOpenInlineField = Object.values(editingFields).some(Boolean)
      if (!hasOpenInlineField) {
        return
      }

      const clickInsideEditingField = event.target.closest('.role-profile-item--editing')
      if (!clickInsideEditingField) {
        setEditingFields({})
      }
    }

    document.addEventListener('mousedown', handleOutsidePointerDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsidePointerDown)
    }
  }, [editingFields])

  const handleFotoChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (pendingFotoPreviewUrl) {
      URL.revokeObjectURL(pendingFotoPreviewUrl)
    }

    const previewUrl = URL.createObjectURL(file)
    setPendingFotoFile(file)
    setPendingFotoPreviewUrl(previewUrl)
    setFotoUrl(previewUrl)

    e.target.value = ''
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const enableFieldEdit = (fieldName) => {
    setEditingFields((current) => ({ ...current, [fieldName]: true }))
  }

  const disableFieldEdit = (fieldName) => {
    setEditingFields((current) => ({ ...current, [fieldName]: false }))
  }

  const isFieldEditing = (fieldName) => Boolean(editingFields[fieldName])

  const handleSaveAllChanges = async () => {
    if (!hasProfileChanges && !hasPendingFotoChange) {
      return true
    }

    try {
      setSaving(true)

      if (hasProfileChanges) {
        await onUpdatePerfil(formData)
      }

      if (hasPendingFotoChange) {
        const uploadData = new FormData()
        uploadData.append('foto', pendingFotoFile)

        const res = await api.post('/centro/perfil/foto', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        if (pendingFotoPreviewUrl) {
          URL.revokeObjectURL(pendingFotoPreviewUrl)
        }

        setFotoUrl(res.data.foto_url)
        setPendingFotoFile(null)
        setPendingFotoPreviewUrl(null)
      }

      setEditingFields({})
      return true
    } catch {
      return false
    } finally {
      setSaving(false)
    }
  }

  const baseFormData = useMemo(() => normalizeFormData(perfil), [perfil])
  const hasProfileChanges = useMemo(
    () => Object.keys(baseFormData).some((key) => formData[key] !== baseFormData[key]),
    [formData, baseFormData],
  )
  const hasPendingFotoChange = Boolean(pendingFotoFile)
  const hasUnsavedChanges = hasProfileChanges || hasPendingFotoChange

  useImperativeHandle(ref, () => ({
    hasUnsavedChanges: () => hasUnsavedChanges,
    isSaving: () => saving,
    saveChanges: handleSaveAllChanges,
  }), [hasUnsavedChanges, saving, handleSaveAllChanges])

  return (
    <section className="role-panel">
      <article className="alumno-profile-card">
        <label className="alumno-profile-photo-edit" aria-label={fotoUrl ? 'Cambiar foto de perfil' : 'Subir foto de perfil'}>
          <span className="alumno-profile-photo-edit__media">
            {fotoUrl ? (
              <img src={fotoUrl} alt="Foto de perfil" className="role-panel__avatar-img" />
            ) : (
              <div className="role-panel__avatar-placeholder">{initialsFromName(formData.nombre || perfil?.nombre)}</div>
            )}
            <span className="alumno-profile-photo-edit__hover" aria-hidden="true" />
          </span>
          <span className="alumno-profile-photo-edit__badge" aria-hidden="true" />
          <span className="alumno-profile-photo-edit__center-icon" aria-hidden="true">
            <img src={lapizIcon} alt="" className="alumno-profile-photo-edit__center-icon-image" />
          </span>
          <input type="file" accept=".jpg,.jpeg,.png,.webp" style={{ display: 'none' }} onChange={handleFotoChange} />
        </label>

        <div className="alumno-profile-card__body">
          <span className="alumno-profile-card__eyebrow">Perfil de centro</span>
          <h3>{formData.nombre || perfil?.nombre || 'Centro sin nombre'}</h3>
          <p>{formData.municipio || perfil?.municipio || '-'} · {formData.codigo_centro || perfil?.codigo_centro || '-'}</p>
        </div>
      </article>

      <form className="empresa-vacancy-form" onSubmit={(event) => { event.preventDefault(); handleSaveAllChanges() }}>
        <div className="role-profile-grid role-profile-grid--empresa">
          <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('nombre') ? 'role-profile-item--editing' : ''}`}>
            <span>Nombre</span>
            {isFieldEditing('nombre') ? (
              <input name="nombre" type="text" className="form-control form-control-sm" value={formData.nombre} onChange={handleChange} onBlur={() => disableFieldEdit('nombre')} required />
            ) : (
              <div className="alumno-profile-inline-edit">
                <strong>{formData.nombre || '-'}</strong>
                <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('nombre')} disabled={saving} aria-label="Editar nombre">
                  <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                </button>
              </div>
            )}
          </article>

          <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('codigo_centro') ? 'role-profile-item--editing' : ''}`}>
            <span>Código</span>
            {isFieldEditing('codigo_centro') ? (
              <input name="codigo_centro" type="text" className="form-control form-control-sm" value={formData.codigo_centro} onChange={handleChange} onBlur={() => disableFieldEdit('codigo_centro')} required />
            ) : (
              <div className="alumno-profile-inline-edit">
                <strong>{formData.codigo_centro || '-'}</strong>
                <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('codigo_centro')} disabled={saving} aria-label="Editar código">
                  <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                </button>
              </div>
            )}
          </article>

          <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('municipio') ? 'role-profile-item--editing' : ''}`}>
            <span>Municipio</span>
            {isFieldEditing('municipio') ? (
              <input name="municipio" type="text" className="form-control form-control-sm" value={formData.municipio} onChange={handleChange} onBlur={() => disableFieldEdit('municipio')} required />
            ) : (
              <div className="alumno-profile-inline-edit">
                <strong>{formData.municipio || '-'}</strong>
                <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('municipio')} disabled={saving} aria-label="Editar municipio">
                  <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                </button>
              </div>
            )}
          </article>

          <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('direccion') ? 'role-profile-item--editing' : ''}`}>
            <span>Dirección</span>
            {isFieldEditing('direccion') ? (
              <input name="direccion" type="text" className="form-control form-control-sm" value={formData.direccion} onChange={handleChange} onBlur={() => disableFieldEdit('direccion')} required />
            ) : (
              <div className="alumno-profile-inline-edit">
                <strong>{formData.direccion || '-'}</strong>
                <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('direccion')} disabled={saving} aria-label="Editar dirección">
                  <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                </button>
              </div>
            )}
          </article>

          <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('telefono') ? 'role-profile-item--editing' : ''}`}>
            <span>Teléfono</span>
            {isFieldEditing('telefono') ? (
              <input name="telefono" type="tel" className="form-control form-control-sm" value={formData.telefono} onChange={handleChange} onBlur={() => disableFieldEdit('telefono')} required />
            ) : (
              <div className="alumno-profile-inline-edit">
                <strong>{formData.telefono || '-'}</strong>
                <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('telefono')} disabled={saving} aria-label="Editar teléfono">
                  <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                </button>
              </div>
            )}
          </article>

          <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('email') ? 'role-profile-item--editing' : ''}`}>
            <span>Email</span>
            {isFieldEditing('email') ? (
              <input name="email" type="email" className="form-control form-control-sm" value={formData.email} onChange={handleChange} onBlur={() => disableFieldEdit('email')} required />
            ) : (
              <div className="alumno-profile-inline-edit">
                <strong>{formData.email || '-'}</strong>
                <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('email')} disabled={saving} aria-label="Editar email">
                  <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                </button>
              </div>
            )}
          </article>

        </div>

        {!hasProfileChanges && !hasPendingFotoChange && (
          <p className="role-panel__cv-empty alumno-profile-edit-hint">Edita algún dato o la foto para habilitar Guardar cambios.</p>
        )}

        <div className="role-panel__form-actions">
          <button type="submit" className="btn btn-success btn-sm" disabled={saving || (!hasProfileChanges && !hasPendingFotoChange)}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => {
              if (pendingFotoPreviewUrl) {
                URL.revokeObjectURL(pendingFotoPreviewUrl)
              }
              setFotoUrl(perfil?.foto_url || null)
              setPendingFotoFile(null)
              setPendingFotoPreviewUrl(null)
              setFormData(normalizeFormData(perfil))
              setEditingFields({})
            }}
            disabled={saving || (!hasProfileChanges && !hasPendingFotoChange)}
          >
            Cancelar cambios
          </button>
        </div>
      </form>
    </section>
  )
}

export default forwardRef(CentroPerfilPanel)
