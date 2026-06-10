import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader'
import api from '../services/api'
import { saveSession } from '../services/auth'

const ROLE_OPTIONS = [
  { key: 'empresa', label: 'Empresa', emoji: '🏢' },
  { key: 'alumno', label: 'Alumno', emoji: '🎓' },
  { key: 'centro', label: 'Centro', emoji: '🏫' },
]

const FORM_CONFIG = {
  empresa: {
    title: 'Registro de empresa',
    fields: [
      { name: 'nombreEmpresa', type: 'text', placeholder: 'Nombre de la empresa', autoComplete: 'organization' },
      { name: 'emailContacto', type: 'email', placeholder: 'Email de contacto', autoComplete: 'email' },
      { name: 'cif', type: 'text', placeholder: 'CIF (ej: A12345678)', autoComplete: 'off', pattern: '[A-Z][0-9]{8}', title: 'Una letra mayúscula seguida de 8 dígitos (ej: A12345678)' },
      { name: 'password', type: 'password', placeholder: 'Contraseña', autoComplete: 'new-password' },
      { name: 'telefono', type: 'tel', placeholder: 'Teléfono (9 dígitos)', autoComplete: 'tel', pattern: '[0-9]{9}', title: 'Exactamente 9 dígitos' },
      { name: 'confirmPassword', type: 'password', placeholder: 'Confirmar contraseña', autoComplete: 'new-password' },
    ],
  },
  alumno: {
    title: 'Registro de alumno',
    fields: [
      { name: 'nombreCompleto', type: 'text', placeholder: 'Nombre y apellidos', autoComplete: 'name' },
      { name: 'email', type: 'email', placeholder: 'Correo electrónico', autoComplete: 'email' },
      { name: 'dni', type: 'text', placeholder: 'DNI (ej: 12345678Z)', autoComplete: 'off', pattern: '[0-9]{8}[A-Z]', title: '8 números y 1 letra mayúscula (ej: 12345678Z)' },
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
      { name: 'codigoCentro', type: 'text', placeholder: 'Código de centro (ej: MAD001)', autoComplete: 'off', pattern: '[A-Z]{3}[0-9]{3}', title: '3 letras mayúsculas y 3 números (ej: MAD001)' },
      { name: 'telefono', type: 'tel', placeholder: 'Teléfono (9 dígitos)', autoComplete: 'tel', pattern: '[0-9]{9}', title: 'Exactamente 9 dígitos' },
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
  const [centros, setCentros] = useState([])

  useEffect(() => {
    if (step !== 'role-form' || selectedRole !== 'alumno' || centros.length > 0) {
      return
    }

    const loadCentros = async () => {
      try {
        const response = await api.get('/register/centros')
        setCentros(response.data?.centros || [])
      } catch {
        setError('No se pudieron cargar los centros. Inténtalo de nuevo.')
      }
    }

    loadCentros()
  }, [step, selectedRole, centros.length])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible')
          }
        })
      },
      { threshold: 0.1 }
    )

    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))

    return () => observer.disconnect()
  }, [step, selectedRole])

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
    const normalizedValue = name === 'cif' || name === 'dni' || name === 'codigoCentro' ? value.toUpperCase() : value
    setForms((prev) => ({
      ...prev,
      [selectedRole]: {
        ...prev[selectedRole],
        [name]: normalizedValue,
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

    if (selectedRole === 'alumno' && !/^[0-9]{8}[A-Z]$/.test(values.dni)) {
      setError('El DNI debe tener 8 números y 1 letra mayúscula (ej: 12345678Z).')
      return
    }

    if (selectedRole === 'centro' && !/^[A-Z]{3}[0-9]{3}$/.test(values.codigoCentro)) {
      setError('El código de centro debe tener 3 letras mayúsculas y 3 números (ej: MAD001).')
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
        dni: values.dni?.toUpperCase(),
        centro: values.centro,
        password: values.password,
        password_confirmation: values.confirmPassword,
      },
      centro: {
        nombreCentro: values.nombreCentro,
        emailContacto: values.emailContacto,
        codigoCentro: values.codigoCentro?.toUpperCase(),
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
  const getRevealDelayClass = (index) => {
    const delays = ['', 'reveal--delay-1', 'reveal--delay-2', 'reveal--delay-3']
    return delays[index % delays.length]
  }

  return (
    <div className="register-page">
      <BrandHeader />

      <main className="register-main">
        <section
          className={`register-panel reveal${step === 'role-form' ? ' register-panel--form' : ''}`}
          aria-label="Registro de usuario"
        >
          {step === 'select-role' ? (
            <>
              <div className="register-role-grid">
                {ROLE_OPTIONS.map((role, index) => {
                  const isSelected = selectedRole === role.key

                  return (
                    <button
                      key={role.key}
                      type="button"
                      className={`register-role-card reveal ${getRevealDelayClass(index)}${isSelected ? ' is-selected' : ''}`}
                      onClick={() => handleSelectRole(role.key)}
                      aria-pressed={isSelected}
                    >
                      <span className="register-role-card-emoji" aria-hidden="true">{role.emoji}</span>
                      <span>{role.label}</span>
                    </button>
                  )
                })}
              </div>

              <button type="button" className="btn btn-primary w-100 mt-3 reveal reveal--delay-3" onClick={handleNextStep}>
                Siguiente
              </button>
            </>
          ) : (
            <>
              <header className="register-form-header reveal">
                <h1>{currentForm.title}</h1>
                <button type="button" className="register-change-role" onClick={handleBackToRoles}>
                  Cambiar tipo de cuenta
                </button>
              </header>

              <form className="register-form reveal reveal--delay-1" onSubmit={handleSubmit}>
                <div className="register-form-grid">
                  {currentForm.fields.map((field, index) => {
                    if (selectedRole === 'alumno' && field.name === 'centro') {
                      return (
                        <input
                          key={field.name}
                          name={field.name}
                          type="text"
                          list="centros-list"
                          placeholder="Busca o escribe el centro"
                          className={`form-control reveal ${getRevealDelayClass(index)}`}
                          autoComplete="off"
                          value={currentFormValues[field.name]}
                          onChange={handleFieldChange}
                          required
                        />
                      )
                    }

                    return (
                      <input
                        key={field.name}
                        name={field.name}
                        type={field.type}
                        placeholder={field.placeholder}
                        className={`form-control reveal ${getRevealDelayClass(index)}`}
                        autoComplete={field.autoComplete}
                        pattern={field.pattern}
                        title={field.title}
                        value={currentFormValues[field.name]}
                        onChange={handleFieldChange}
                        required
                      />
                    )
                  })}
                </div>

                {selectedRole === 'alumno' ? (
                  <datalist id="centros-list">
                    {centros.map((centro) => (
                      <option key={centro.id_centro} value={centro.nombre} />
                    ))}
                  </datalist>
                ) : null}

                {error ? <p className="alert alert-danger py-2 mb-0 mt-2 reveal reveal--delay-2">{error}</p> : null}

                <button type="submit" className="btn btn-primary w-100 mt-3 reveal reveal--delay-3" disabled={loading}>
                  {loading ? 'Creando cuenta...' : 'Crear cuenta'}
                </button>
              </form>
            </>
          )}

          <p className="register-link-text reveal reveal--delay-3">
            ¿Ya tienes una cuenta? <Link to="/login">Inicia Sesión</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default RegisterPage
