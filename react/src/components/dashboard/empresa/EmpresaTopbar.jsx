import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logoutIcon from '../../../assets/cerrar-sesion.png'
import usuarioIcon from '../../../assets/usuario.png'

function initialsFromName(name) {
  if (!name) {
    return 'DC'
  }

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || '')
    .join('')
}

const PLAN_BADGE = { start: '⭐ Start', growth: '🚀 Growth', pro: '👑 Pro' }

function EmpresaTopbar({ userName, perfil, greeting, onLogout, onOpenProfile, plan }) {
  const navigate = useNavigate()
  const initials = initialsFromName(userName)
  const planLabel = PLAN_BADGE[plan] ?? PLAN_BADGE.start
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
    <header className="empresa-topbar role-topbar role-topbar--empresa">
      <div className="empresa-topbar__intro role-topbar__intro--profile">
        <span className="empresa-topbar__eyebrow">Panel de empresa</span>
        <div className="empresa-topbar__identity">
          {perfil?.foto_url ? (
            <img
              className="alumno-topbar__photo"
              src={perfil.foto_url}
              alt={`Foto de perfil de ${userName}`}
            />
          ) : perfil?.logo_url ? (
            <img
              className="empresa-topbar__logo"
              src={perfil.logo_url}
              alt={`Logo de ${userName}`}
            />
          ) : (
            <div className="empresa-avatar empresa-avatar--topbar">{initials}</div>
          )}

          <div className="role-topbar__copy">
            <h1 className="empresa-topbar__title">{userName}</h1>
            <p className="empresa-topbar__subtitle">{greeting}. Gestiona vacantes y candidaturas desde un solo lugar.</p>
          </div>
        </div>
      </div>

      <div className="empresa-topbar__actions">
        <div className="empresa-profile-menu" ref={profileMenuRef}>
          <button
            type="button"
            className={`empresa-profile-trigger empresa-profile-trigger--icon-only ${isProfileMenuOpen ? 'is-open' : ''}`}
            onClick={() => setIsProfileMenuOpen((current) => !current)}
            aria-haspopup="menu"
            aria-expanded={isProfileMenuOpen}
            aria-label="Abrir menu de perfil"
          >
            <img className="alumno-topbar__user-icon" src={usuarioIcon} alt="" aria-hidden="true" />
            <span className="alumno-topbar__profile-label">Mi perfil</span>
            <span className="empresa-profile-trigger__chevron" aria-hidden="true">▾</span>
          </button>

          {isProfileMenuOpen && (
            <div className="empresa-profile-dropdown" role="menu" aria-label="Menu de perfil">
              <div className="empresa-profile-dropdown__summary">
                <span className="empresa-profile-dropdown__label">Sesion activa</span>
                <strong>{userName}</strong>
                <span>{planLabel}</span>
              </div>
              
              <button
                type="button"
                className="empresa-profile-dropdown__item"
                role="menuitem"
                onClick={() => { navigate('/planes?scope=empresa'); setIsProfileMenuOpen(false) }}
              >
                <span>💳 Mejorar plan</span>
              </button>
              <button
                type="button"
                className="empresa-profile-dropdown__item"
                role="menuitem"
                onClick={() => {
                  onOpenProfile?.()
                  setIsProfileMenuOpen(false)
                }}
              >
                <span>Ver perfil de empresa</span>
                <img className="empresa-profile-dropdown__icon" src="/icons/eye.png" alt="" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="empresa-profile-dropdown__item empresa-profile-dropdown__item--danger"
                onClick={onLogout}
                role="menuitem"
              >
                <span>Cerrar sesión</span>
                <img className="empresa-profile-dropdown__icon" src={logoutIcon} alt="" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default EmpresaTopbar