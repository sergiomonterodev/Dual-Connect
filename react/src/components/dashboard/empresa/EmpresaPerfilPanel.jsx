import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import api from '../../../services/api'
import lapizIcon from '../../../assets/lapiz.png'

function initialsFromName(name) {
  if (!name) {
    return 'EM'
  }

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || '')
    .join('')
}

function normalizeFormData(perfil) {
  return {
    nombre: perfil?.nombre || '',
    sector: perfil?.sector || '',
    municipio: perfil?.municipio || '',
    direccion: perfil?.direccion || '',
    telefono: perfil?.telefono || '',
    email: perfil?.email || '',
  }
}

function EmpresaPerfilPanel({ perfil, onUpdatePerfil }, ref) {
  const panelRef = useRef(null)
  const [formData, setFormData] = useState(normalizeFormData(perfil))
  const [editingFields, setEditingFields] = useState({})
  const [saving, setSaving] = useState(false)
  const [fotoUrl, setFotoUrl] = useState(perfil?.foto_url || perfil?.logo_url || null)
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
    const nextFotoUrl = perfil?.foto_url || perfil?.logo_url || null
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

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleFotoChange = (e) => {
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

        const res = await api.post('/empresa/perfil/foto', uploadData, {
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
    <section className="role-panel" ref={panelRef}>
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
          <span className="alumno-profile-card__eyebrow">Perfil de empresa</span>
          <h3>{formData.nombre || perfil?.nombre || 'Empresa sin nombre'}</h3>
          <p>{formData.sector || perfil?.sector || '-'} · {formData.municipio || perfil?.municipio || '-'}</p>
        </div>
      </article>

      <form className="empresa-vacancy-form" onSubmit={(e) => { e.preventDefault(); handleSaveAllChanges() }}>
        <div className="role-profile-grid role-profile-grid--empresa">
          <article className="role-profile-item">
            <span>CIF</span>
            <strong>{perfil?.cif || '-'}</strong>
          </article>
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
          <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('sector') ? 'role-profile-item--editing' : ''}`}>
            <span>Sector</span>
            {isFieldEditing('sector') ? (
              <input name="sector" type="text" className="form-control form-control-sm" value={formData.sector} onChange={handleChange} onBlur={() => disableFieldEdit('sector')} required />
            ) : (
              <div className="alumno-profile-inline-edit">
                <strong>{formData.sector || '-'}</strong>
                <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('sector')} disabled={saving} aria-label="Editar sector">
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
              <input name="telefono" type="tel" className="form-control form-control-sm" value={formData.telefono} onChange={handleChange} onBlur={() => disableFieldEdit('telefono')} required pattern="[0-9]{9}" title="9 dígitos" />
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

        <div className="role-panel__form-actions">
          <button type="submit" className="btn btn-success btn-sm" disabled={saving || (!hasProfileChanges && !hasPendingFotoChange)}>
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default forwardRef(EmpresaPerfilPanel)