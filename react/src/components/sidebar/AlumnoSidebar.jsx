import { useState } from 'react'
import logoSrc from '../../assets/logo.jfif'
import iconInicio from '../../assets/casa.png'
import iconVacantes from '../../assets/vacante-de-trabajo.png'
import iconNotificaciones from '../../assets/notificacion.png'
import iconPerfil from '../../assets/perfil.png'
import iconAjustes from '../../assets/ajustes.png'

const NAV_ITEMS = [
  { label: 'Inicio', icon: iconInicio },
  { label: 'Mis Candidaturas', icon: iconVacantes },
  { label: 'Sugerencias', icon: iconNotificaciones },
  { label: 'Perfil', icon: iconPerfil },
  { label: 'Ajustes', icon: iconAjustes },
]

const CLICKABLE_TABS = new Set(['Inicio', 'Mis Candidaturas', 'Sugerencias'])

function AlumnoSidebar({ candidaturasCount = 0, onLogout }) {
  const [activeTab, setActiveTab] = useState('Inicio')
  const [perfilOpen, setPerfilOpen] = useState(false)
  const [ajustesOpen, setAjustesOpen] = useState(false)

  const handleNavClick = (label) => {
    if (label === 'Perfil') {
      setPerfilOpen((prev) => !prev)
      setAjustesOpen(false)
    } else if (label === 'Ajustes') {
      setAjustesOpen((prev) => !prev)
      setPerfilOpen(false)
    } else if (CLICKABLE_TABS.has(label)) {
      setActiveTab(label)
      setPerfilOpen(false)
      setAjustesOpen(false)
    }
  }

  return (
    <aside className="empresa-sidebar alumno-sidebar">
      <div className="empresa-sidebar__brand">
        <div className="empresa-sidebar__logo">
          <img src={logoSrc} alt="DualConnect" />
        </div>
        <p className="empresa-sidebar__title">DualConnect</p>
      </div>

      <nav className="empresa-sidebar__nav" aria-label="Menu principal de alumno">
        {NAV_ITEMS.map((item) => (
          <div key={item.label} className="empresa-sidebar__nav-item">
            <button
              type="button"
              className={`empresa-sidebar__link${activeTab === item.label ? ' is-active' : ''}`}
              onClick={() => handleNavClick(item.label)}
              aria-expanded={item.label === 'Perfil' ? perfilOpen : item.label === 'Ajustes' ? ajustesOpen : undefined}
            >
              <img className="empresa-sidebar__icon" src={item.icon} alt="" aria-hidden="true" />
              <span>{item.label}</span>
              {item.label === 'Mis Candidaturas' && candidaturasCount > 0 ? (
                <span className="empresa-sidebar__badge">{candidaturasCount}</span>
              ) : null}
              {(item.label === 'Perfil' || item.label === 'Ajustes') ? (
                <span
                  className="empresa-sidebar__chevron"
                  style={{
                    transform: (item.label === 'Perfil' ? perfilOpen : ajustesOpen) ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                  aria-hidden="true"
                >▾</span>
              ) : null}
            </button>

            {item.label === 'Perfil' && perfilOpen && (
              <div className="empresa-sidebar__dropdown">
                <button type="button" className="empresa-sidebar__dropdown-item">
                  Ver perfil académico
                </button>
                <button
                  type="button"
                  className="empresa-sidebar__dropdown-item empresa-sidebar__dropdown-item--danger"
                  onClick={onLogout}
                >
                  Cerrar sesión
                </button>
              </div>
            )}

            {item.label === 'Ajustes' && ajustesOpen && (
              <div className="empresa-sidebar__dropdown">
                <button type="button" className="empresa-sidebar__dropdown-item">
                  Notificaciones
                </button>
                <button type="button" className="empresa-sidebar__dropdown-item">
                  Privacidad
                </button>
                <button type="button" className="empresa-sidebar__dropdown-item">
                  Soporte
                </button>
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default AlumnoSidebar