import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import api from '../../../services/api'
import lapizIcon from '../../../assets/lapiz.png'
import papeleraIcon from '../../../assets/papelera.png'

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

function normalizeFormData(data) {
  return {
    nombre: data?.nombre || '',
    apellidos: data?.apellidos || '',
    email: data?.email || '',
    sexo: data?.sexo || 'Sin especificar',
    curso: data?.curso || '',
    disponibilidad: data?.disponibilidad || '',
    municipio: data?.municipio || '',
  }
}

function fileNameFromUrl(url) {
  if (!url) {
    return ''
  }

  const cleanUrl = url.split('?')[0]
  const fileName = cleanUrl.split('/').pop() || ''

  try {
    return decodeURIComponent(fileName)
  } catch {
    return fileName
  }
}

function fileNameFromPerfil(perfil) {
  if (perfil?.cv_file_name) {
    return perfil.cv_file_name
  }

  return fileNameFromUrl(perfil?.cv_url)
}

function AlumnoPerfilPanel({ perfil, onUpdatePerfil, onFotoUpdated, onUploadCv, onRemoveCv }, ref) {
  const panelRef = useRef(null)
  const preserveNextServerCvFileNameSyncRef = useRef(false)
  const [formData, setFormData] = useState(normalizeFormData(perfil))
  const [editingFields, setEditingFields] = useState({})
  const [saving, setSaving] = useState(false)
  const [cvSubido, setCvSubido] = useState(Boolean(perfil?.cv_url))
  const [showCvUploadSuccess, setShowCvUploadSuccess] = useState(false)
  const [pendingCvFile, setPendingCvFile] = useState(null)
  const [uploadedCvFileName, setUploadedCvFileName] = useState(fileNameFromPerfil(perfil))
  const [isRemoveCvConfirmOpen, setIsRemoveCvConfirmOpen] = useState(false)
  const [removingCv, setRemovingCv] = useState(false)
  const [fotoUrl, setFotoUrl] = useState(perfil?.foto_url || null)
  const [persistedFotoUrl, setPersistedFotoUrl] = useState(perfil?.foto_url || null)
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
    if (!pendingFotoFile) {
      const nextFotoUrl = perfil?.foto_url || null
      setPersistedFotoUrl(nextFotoUrl)
      setFotoUrl(nextFotoUrl)
    }
  }, [perfil?.foto_url, pendingFotoFile])

  useEffect(() => {
    setFormData(normalizeFormData(perfil))
    setCvSubido(Boolean(perfil?.cv_url))
    setShowCvUploadSuccess(false)
    setPendingCvFile(null)
    setIsRemoveCvConfirmOpen(false)
    setRemovingCv(false)
    if (preserveNextServerCvFileNameSyncRef.current) {
      preserveNextServerCvFileNameSyncRef.current = false
    } else {
      setUploadedCvFileName(fileNameFromPerfil(perfil))
    }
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    await handleSaveAllChanges()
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
    if (!hasProfileChanges && !hasPendingFotoChange && !hasPendingCvChange) {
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

        const res = await api.post('/alumno/perfil/foto', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        if (pendingFotoPreviewUrl) {
          URL.revokeObjectURL(pendingFotoPreviewUrl)
        }

        setPersistedFotoUrl(res.data.foto_url)
        setFotoUrl(res.data.foto_url)
        setPendingFotoFile(null)
        setPendingFotoPreviewUrl(null)
        onFotoUpdated?.(res.data.foto_url)
      }

      if (hasPendingCvChange) {
        const nextCvFileName = pendingCvFile?.name || ''

        preserveNextServerCvFileNameSyncRef.current = true

        if (onUploadCv) {
          await onUploadCv(pendingCvFile)
        } else {
          const form = new FormData()
          form.append('cv', pendingCvFile)
          await api.post('/alumno/perfil/cv', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
          })
        }

        setPendingCvFile(null)
        setCvSubido(true)
        setUploadedCvFileName(nextCvFileName)
        setShowCvUploadSuccess(false)
      }

      setEditingFields({})
      return true
    } catch {
      // Keep pending changes so user can retry.
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleCvChange = (e) => {
    if (e.target.files[0]) {
      setPendingCvFile(e.target.files[0])
      setShowCvUploadSuccess(true)
      e.target.value = ''
    }
  }

  const handleOpenRemoveCvConfirm = () => {
    if (saving || removingCv) {
      return
    }

    setIsRemoveCvConfirmOpen(true)
  }

  const handleCloseRemoveCvConfirm = () => {
    if (removingCv) {
      return
    }

    setIsRemoveCvConfirmOpen(false)
  }

  const handleConfirmRemoveCv = async () => {
    if (removingCv) {
      return
    }

    const hadServerCv = Boolean(perfil?.cv_url)

    if (hasPendingCvChange) {
      setPendingCvFile(null)
      setShowCvUploadSuccess(false)
    }

    if (!hadServerCv) {
      setCvSubido(false)
      setUploadedCvFileName('')
      setIsRemoveCvConfirmOpen(false)
      return
    }

    try {
      setRemovingCv(true)

      let removed = false

      if (onRemoveCv) {
        removed = await onRemoveCv()
      } else {
        await api.delete('/alumno/perfil/cv')
        removed = true
      }

      if (!removed) {
        return
      }

      setCvSubido(false)
      setUploadedCvFileName('')
      setShowCvUploadSuccess(false)
      setPendingCvFile(null)
      setIsRemoveCvConfirmOpen(false)
    } finally {
      setRemovingCv(false)
    }
  }

  const handlePreviewCv = () => {
    if (hasPendingCvChange && pendingCvFile) {
      const url = URL.createObjectURL(pendingCvFile)
      window.open(url, '_blank', 'noopener,noreferrer')
    } else if (perfil?.cv_url) {
      window.open(perfil.cv_url, '_blank', 'noopener,noreferrer')
    }
  }

  const handleDownloadCv = () => {
    if (hasPendingCvChange && pendingCvFile) {
      const url = URL.createObjectURL(pendingCvFile)
      const a = document.createElement('a')
      a.href = url
      a.download = pendingCvFile.name
      a.click()
      URL.revokeObjectURL(url)
    } else if (perfil?.cv_url) {
      const a = document.createElement('a')
      a.href = perfil.cv_url
      a.download = uploadedCvFileName || 'curriculum'
      a.target = '_blank'
      a.click()
    }
  }

  const profileInitials = initialsFromPerfil(perfil)
  const hasPendingFotoChange = Boolean(pendingFotoFile)
  const hasPendingCvChange = Boolean(pendingCvFile)
  const cvFileNameToShow = hasPendingCvChange ? pendingCvFile?.name : uploadedCvFileName
  const baseFormData = useMemo(() => normalizeFormData(perfil), [perfil])
  const hasProfileChanges = useMemo(
    () => Object.keys(baseFormData).some((key) => formData[key] !== baseFormData[key]),
    [formData, baseFormData],
  )
  const hasUnsavedChanges = hasProfileChanges || hasPendingFotoChange || hasPendingCvChange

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
              <span className="alumno-profile-card__eyebrow">Perfil académico</span>
              <h3>{[formData.nombre, formData.apellidos].filter(Boolean).join(' ') || 'Alumno sin nombre'}</h3>
              <p>{perfil?.ciclo || '-'} · {formData.curso || '-'}</p>
              <div className="alumno-profile-card__meta">
                <span>{perfil?.centro || '-'}</span>
              </div>
            </div>
          </article>

          <form id="alumno-perfil-form" className="empresa-vacancy-form" onSubmit={handleSubmit}>
            <div className="role-profile-grid">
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
              <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('apellidos') ? 'role-profile-item--editing' : ''}`}>
                <span>Apellidos</span>
                {isFieldEditing('apellidos') ? (
                  <input name="apellidos" type="text" className="form-control form-control-sm" value={formData.apellidos} onChange={handleChange} onBlur={() => disableFieldEdit('apellidos')} required />
                ) : (
                  <div className="alumno-profile-inline-edit">
                    <strong>{formData.apellidos || '-'}</strong>
                    <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('apellidos')} disabled={saving} aria-label="Editar apellidos">
                      <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                    </button>
                  </div>
                )}
              </article>
              <article className="role-profile-item">
                <span>Email</span>
                <strong>{formData.email || '-'}</strong>
              </article>
              <article className="role-profile-item">
                <span>DNI</span>
                <strong>{perfil?.dni || '-'}</strong>
              </article>
              <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('sexo') ? 'role-profile-item--editing' : ''}`}>
                <span>Sexo</span>
                {isFieldEditing('sexo') ? (
                  <select name="sexo" className="form-select form-select-sm" value={formData.sexo} onChange={handleChange} onBlur={() => disableFieldEdit('sexo')}>
                    <option value="Sin especificar">Sin especificar</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                ) : (
                  <div className="alumno-profile-inline-edit">
                    <strong>{formData.sexo || 'Sin especificar'}</strong>
                    <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('sexo')} disabled={saving} aria-label="Editar sexo">
                      <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                    </button>
                  </div>
                )}
              </article>
              <article className="role-profile-item">
                <span>Centro</span>
                <strong>{perfil?.centro || '-'}</strong>
              </article>
              <article className="role-profile-item">
                <span>Ciclo</span>
                <strong>{perfil?.ciclo || '-'}</strong>
              </article>
              <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('curso') ? 'role-profile-item--editing' : ''}`}>
                <span>Curso</span>
                {isFieldEditing('curso') ? (
                  <input name="curso" type="text" className="form-control form-control-sm" value={formData.curso} onChange={handleChange} onBlur={() => disableFieldEdit('curso')} required />
                ) : (
                  <div className="alumno-profile-inline-edit">
                    <strong>{formData.curso || '-'}</strong>
                    <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('curso')} disabled={saving} aria-label="Editar curso">
                      <img src={lapizIcon} alt="" className="alumno-profile-inline-edit__icon" />
                    </button>
                  </div>
                )}
              </article>
              <article className={`role-profile-item role-profile-item--inline-edit ${isFieldEditing('disponibilidad') ? 'role-profile-item--editing' : ''}`}>
                <span>Disponibilidad</span>
                {isFieldEditing('disponibilidad') ? (
                  <select name="disponibilidad" className="form-select form-select-sm" value={formData.disponibilidad} onChange={handleChange} onBlur={() => disableFieldEdit('disponibilidad')} required>
                    <option value="Jornada Completa">Jornada Completa</option>
                    <option value="Media Jornada Mañana">Media Jornada Mañana</option>
                    <option value="Media Jornada Tarde">Media Jornada Tarde</option>
                    <option value="Flexible">Flexible</option>
                    <option value="Sin especificar">Sin especificar</option>
                  </select>
                ) : (
                  <div className="alumno-profile-inline-edit">
                    <strong>{formData.disponibilidad || '-'}</strong>
                    <button type="button" className="alumno-profile-inline-edit__btn" onClick={() => enableFieldEdit('disponibilidad')} disabled={saving} aria-label="Editar disponibilidad">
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
            </div>

          </form>

      {!hasProfileChanges && (
        <p className="role-panel__cv-empty alumno-profile-edit-hint">Edita cualquier campo permitido para habilitar Guardar cambios.</p>
      )}

      <div className="role-panel__divider">
        <h3>Curriculum Vitae</h3>
        {cvSubido || hasPendingCvChange ? (
          <div className="role-panel__cv-info">
            {cvFileNameToShow ? (
              <button type="button" className="role-panel__cv-file-name role-panel__cv-file-name--link" onClick={handlePreviewCv}>
                {cvFileNameToShow}
              </button>
            ) : null}
            <div className="role-panel__cv-actions">
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handlePreviewCv}>
                Vista previa
              </button>
              
              <label className="btn btn-outline-secondary btn-sm">
                Cambiar CV
                <input type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }} onChange={handleCvChange} />
              </label>

              <button
                type="button"
                className="role-panel__cv-remove-btn"
                onClick={handleOpenRemoveCvConfirm}
                disabled={saving || removingCv}
                aria-label="Quitar CV"
                title="Quitar CV"
              >
                <img src={papeleraIcon} alt="" className="role-panel__cv-remove-icon" />
              </button>
            </div>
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

        {showCvUploadSuccess ? <span className="role-panel__cv-success">✓ Subido correctamente</span> : null}

        <div className="alumno-profile-photo-actions">
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={handleSaveAllChanges}
            disabled={saving || (!hasProfileChanges && !hasPendingFotoChange && !hasPendingCvChange)}
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </div>

      {isRemoveCvConfirmOpen && (
        <div className="alumno-profile-cv-confirm-backdrop" onClick={handleCloseRemoveCvConfirm}>
          <div className="empresa-modal alumno-profile-cv-confirm" onClick={(event) => event.stopPropagation()}>
            <div className="empresa-modal__header">
              <h2>Quitar CV</h2>
            </div>
            <p className="alumno-profile-cv-confirm__text">
              ¿Seguro que quieres quitar tu documento del currículum? Esta acción eliminará el archivo actual.
            </p>
            <div className="empresa-modal__actions">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={handleCloseRemoveCvConfirm}
                disabled={removingCv}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleConfirmRemoveCv}
                disabled={removingCv}
              >
                {removingCv ? 'Quitando...' : 'Sí, quitar CV'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default forwardRef(AlumnoPerfilPanel)
