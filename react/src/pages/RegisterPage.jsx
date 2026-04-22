import { useState } from 'react'
import { Link } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader'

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
  const [step, setStep] = useState('select-role')
  const [selectedRole, setSelectedRole] = useState('empresa')
  const [forms, setForms] = useState(buildInitialFormState)

  const handleSelectRole = (role) => {
    setSelectedRole(role)
  }

  const handleNextStep = () => {
    setStep('role-form')
  }

  const handleBackToRoles = () => {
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

                <button type="submit" className="register-next-button">
                  Crear cuenta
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
