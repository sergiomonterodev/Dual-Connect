import { useEffect, useRef, useState } from 'react'
import logoutIcon from '../../../assets/cerrar-sesion.png'

function initialsFromName(name) {
  if (!name) {
    return 'AL'
  }

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || '')
    .join('')
}

function AlumnoTopbar({ userName, perfil, greeting, onLogout, onOpenProfile }) {
  const initials = initialsFromName(userName)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const profileMenuRef = useRef(null)

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileMenuOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <header className="empresa-topbar role-topbar role-topbar--alumno">
      <div className="empresa-topbar__intro alumno-topbar__intro">
        <span className="empresa-topbar__eyebrow alumno-topbar__eyebrow">Panel de alumno</span>
        <div className="alumno-topbar__identity">
          {perfil?.foto_url ? (
            <img
              className="alumno-topbar__photo"
              src={perfil.foto_url}
              alt={`Foto de perfil de ${userName}`}
            />
          ) : (
            <div className="empresa-avatar empresa-avatar--topbar">{initials}</div>
          )}

          <div className="alumno-topbar__copy">
            <h1 className="empresa-topbar__title">{userName}</h1>
            <p className="empresa-topbar__subtitle">{greeting}. Sigue avanzando en tus candidaturas.</p>
          </div>
        </div>
      </div>

      <div className="empresa-topbar__actions">
        <div className="empresa-profile-menu" ref={profileMenuRef}>
          <button
            type="button"
            className={`empresa-profile-trigger ${isProfileMenuOpen ? 'is-open' : ''}`}
            onClick={() => setIsProfileMenuOpen((current) => !current)}
            aria-haspopup="menu"
            aria-expanded={isProfileMenuOpen}
            aria-label="Abrir menu de perfil"
          >
            {perfil?.foto_url ? (
              <img
                className="alumno-topbar__photo alumno-topbar__photo--trigger"
                src={perfil.foto_url}
                alt=""
                aria-hidden="true"
              />
            ) : (
              <div className="empresa-avatar empresa-avatar--topbar">{initials}</div>
            )}
            <div className="empresa-profile-trigger__content">
              <strong>{userName}</strong>
              <span>Cuenta de alumno</span>
            </div>
            <span className="empresa-profile-trigger__chevron" aria-hidden="true">▾</span>
          </button>

          {isProfileMenuOpen && (
            <div className="empresa-profile-dropdown" role="menu" aria-label="Menu de perfil">
              <div className="empresa-profile-dropdown__summary">
                <span className="empresa-profile-dropdown__label">Sesion activa</span>
                <strong>{userName}</strong>
                <span>Alumno</span>
              </div>

              <button
                type="button"
                className="empresa-profile-dropdown__item"
                role="menuitem"
                onClick={() => {
                  onOpenProfile?.()
                  setIsProfileMenuOpen(false)
                }}
              >
                <span>Ver perfil de alumno</span>
              </button>
              <button
                type="button"
                className="empresa-profile-dropdown__item empresa-profile-dropdown__item--danger"
                onClick={onLogout}
                role="menuitem"
              >
                <span>Cerrar sesion</span>
                <img className="empresa-profile-dropdown__icon" src={logoutIcon} alt="" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default AlumnoTopbar