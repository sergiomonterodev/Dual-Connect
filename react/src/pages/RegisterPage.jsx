import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader'
import api from '../services/api'
import { saveSession } from '../services/auth'

const ROLE_OPTIONS = [
  { key: 'empresa', label: 'Soy Empresa', emoji: '🏢' },
  { key: 'alumno', label: 'Soy Alumno', emoji: '🎓' },
  { key: 'centro', label: 'Soy Centro', emoji: '🏫' },
]

const FORM_CONFIG = {
  empresa: {
    title: 'Registro de empresa',
    fields: [
      { name: 'nombreEmpresa', type: 'text', placeholder: 'Nombre de la empresa', autoComplete: 'organization' },
      { name: 'emailContacto', type: 'email', placeholder: 'Email de contacto', autoComplete: 'email' },
      { name: 'cif', type: 'text', placeholder: 'CIF', autoComplete: 'off' },
      { name: 'password', type: 'password', placeholder: 'Contraseña', autoComplete: 'new-password' },
      { name: 'telefono', type: 'tel', placeholder: 'Teléfono', autoComplete: 'tel' },
      { name: 'confirmPassword', type: 'password', placeholder: 'Confirmar contraseña', autoComplete: 'new-password' },
    ],
  },
  alumno: {
    title: 'Registro de alumno',
    fields: [
      { name: 'nombreCompleto', type: 'text', placeholder: 'Nombre y apellidos', autoComplete: 'name' },
      { name: 'email', type: 'email', placeholder: 'Correo electrónico', autoComplete: 'email' },
      { name: 'dni', type: 'text', placeholder: 'DNI/NIE', autoComplete: 'off' },
      { name: 'centro', type: 'text', placeholder: 'Centro de estudios', autoComplete: 'organization' },
      { name: 'password', type: 'password', placeholder: 'Contraseña', autoComplete: 'new-password' },
      { name: 'confirmPassword', type: 'password', placeholder: 'Confirmar contraseña', autoComplete: 'new-password' },
    ],
  },
  centro: {
    title: 'Registro de centro',
    fields: [
      { name: 'nombreCentro', type: 'text', placeholder: 'Nombre del centro', autoComplete: 'organization' },
      { name: 'emailContacto', type: 'email', placeholder: 'Email de contacto', autoComplete: 'email' },
      { name: 'codigoCentro', type: 'text', placeholder: 'Código de centro', autoComplete: 'off' },
      { name: 'telefono', type: 'tel', placeholder: 'Teléfono', autoComplete: 'tel' },
      { name: 'password', type: 'password', placeholder: 'Contraseña', autoComplete: 'new-password' },
      { name: 'confirmPassword', type: 'password', placeholder: 'Confirmar contraseña', autoComplete: 'new-password' },
    ],
  },
}

const buildInitialFormState = () => Object.fromEntries(
  Object.entries(FORM_CONFIG).map(([role, config]) => [
    role,
    Object.fromEntries(config.fields.map((field) => [field.name, ''])),
  ]),
)

function RegisterPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('select-role')
  const [selectedRole, setSelectedRole] = useState('empresa')
  const [forms, setForms] = useState(buildInitialFormState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSelectRole = (role) => {
    setSelectedRole(role)
    setError('')
  }

  const handleNextStep = () => {
    setError('')
    setStep('role-form')
  }

  const handleBackToRoles = () => {
    setError('')
    setStep('select-role')
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    setForms((prev) => ({
      ...prev,
      [selectedRole]: {
        ...prev[selectedRole],
        [name]: value,
      },
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    const values = forms[selectedRole]

    const missingField = Object.values(values).some((value) => value.trim() === '')
    if (missingField) {
      setError('Completa todos los campos para continuar.')
      return
    }

    if (!values.password || values.password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.')
      return
    }

    if (values.password !== values.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    const emailValue = values.emailContacto || values.email
    if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setError('Introduce un correo electrónico válido.')
      return
    }

    const payloadByRole = {
      empresa: {
        nombreEmpresa: values.nombreEmpresa,
        emailContacto: values.emailContacto,
        cif: values.cif,
        telefono: values.telefono,
        password: values.password,
        password_confirmation: values.confirmPassword,
      },
      alumno: {
        nombreCompleto: values.nombreCompleto,
        email: values.email,
        dni: values.dni,
        centro: values.centro,
        password: values.password,
        password_confirmation: values.confirmPassword,
      },
      centro: {
        nombreCentro: values.nombreCentro,
        emailContacto: values.emailContacto,
        codigoCentro: values.codigoCentro,
        telefono: values.telefono,
        password: values.password,
        password_confirmation: values.confirmPassword,
      },
    }

    const submit = async () => {
      setLoading(true)

      try {
        const response = await api.post(`/register/${selectedRole}`, payloadByRole[selectedRole])
        saveSession(response.data.access_token, response.data.user)
        navigate('/dashboard', { replace: true })
      } catch (requestError) {
        const validationErrors = requestError?.response?.data?.errors
        if (validationErrors && typeof validationErrors === 'object') {
          const firstError = Object.values(validationErrors).flat()[0]
          setError(firstError || 'No se pudo completar el registro.')
        } else {
          setError(requestError?.response?.data?.message || 'No se pudo completar el registro.')
        }
      } finally {
        setLoading(false)
      }
    }

    submit()
  }

  const currentForm = FORM_CONFIG[selectedRole]
  const currentFormValues = forms[selectedRole]
  const selectedRoleLabel = ROLE_OPTIONS.find((option) => option.key === selectedRole)?.label || ''

  return (
    <div className="register-page">
      <BrandHeader />

      <main className="register-main">
        <section
          className={`register-panel${step === 'role-form' ? ' register-panel--form' : ''}`}
          aria-label="Registro de usuario"
        >
          {step === 'select-role' ? (
            <>
              <div className="register-role-grid">
                {ROLE_OPTIONS.map((role) => {
                  const isSelected = selectedRole === role.key

                  return (
                    <button
                      key={role.key}
                      type="button"
                      className={`register-role-card${isSelected ? ' is-selected' : ''}`}
                      onClick={() => handleSelectRole(role.key)}
                      aria-pressed={isSelected}
                    >
                      <span className="register-role-card-emoji" aria-hidden="true">{role.emoji}</span>
                      <span>{role.label}</span>
                    </button>
                  )
                })}
              </div>

              <button type="button" className="register-next-button" onClick={handleNextStep}>
                Siguiente
              </button>
            </>
          ) : (
            <>
              <header className="register-form-header">
                <p className="register-form-role">{selectedRoleLabel}</p>
                <h1>{currentForm.title}</h1>
                <button type="button" className="register-change-role" onClick={handleBackToRoles}>
                  Cambiar tipo de cuenta
                </button>
              </header>

              <form className="register-form" onSubmit={handleSubmit}>
                <div className="register-form-grid">
                  {currentForm.fields.map((field) => (
                    <input
                      key={field.name}
                      name={field.name}
                      type={field.type}
                      placeholder={field.placeholder}
                      autoComplete={field.autoComplete}
                      value={currentFormValues[field.name]}
                      onChange={handleFieldChange}
                      required
                    />
                  ))}
                </div>

                {error ? <p className="error-box">{error}</p> : null}

                <button type="submit" className="register-next-button" disabled={loading}>
                  {loading ? 'Creando cuenta...' : 'Crear cuenta'}
                </button>
              </form>
            </>
          )}

          <p className="register-link-text">
            ¿Ya tienes una cuenta? <Link to="/login">Inicia Sesión</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default RegisterPage
