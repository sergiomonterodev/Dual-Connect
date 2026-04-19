import { useState } from 'react'
import { Link } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader'

const ROLE_OPTIONS = [
  { key: 'empresa', label: 'Soy Empresa', emoji: '🏢' },
  { key: 'alumno', label: 'Soy Alumno', emoji: '🎓' },
  { key: 'centro', label: 'Soy Centro', emoji: '🏫' },
]

function RegisterPage() {
  const [selectedRole, setSelectedRole] = useState('empresa')

  const handleSelectRole = (role) => {
    setSelectedRole(role)
  }

  const handleNextStep = () => {
    // Placeholder for the next registration step once backend flow is defined.
    window.alert(`Has seleccionado: ${ROLE_OPTIONS.find((option) => option.key === selectedRole)?.label}`)
  }

  return (
    <div className="register-page">
      <BrandHeader />

      <main className="register-main">
        <section className="register-panel" aria-label="Selecciona tu perfil para crear cuenta">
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

          <p className="register-link-text">
            ¿Ya tienes una cuenta? <Link to="/login">Inicia Sesión</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default RegisterPage
