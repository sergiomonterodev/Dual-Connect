import { useState } from 'react'
import { getTheme, toggleTheme } from '../../services/theme'
import logoSrc from '../../assets/logo.jfif'
import iconInicio from '../../assets/casa.png'
import iconVacantes from '../../assets/vacante-de-trabajo.png'
import iconNotificaciones from '../../assets/notificacion.png'
import iconAjustes from '../../assets/ajustes.png'

const NAV_ITEMS = [
  { label: 'Inicio', icon: iconInicio },
  { label: 'Mis Candidaturas', icon: iconVacantes },
  { label: 'Notificaciones', icon: iconNotificaciones },
  { label: 'Sugerencias', icon: iconNotificaciones },
  { label: 'Ajustes', icon: iconAjustes },
]

const CLICKABLE_TABS = new Set(['Inicio', 'Mis Candidaturas', 'Sugerencias'])

function AlumnoSidebar({ candidaturasCount = 0, notificacionesCount = 0 }) {
  const [activeTab, setActiveTab] = useState('Inicio')
  const [ajustesOpen, setAjustesOpen] = useState(false)
  const [tema, setTema] = useState(getTheme())

  const handleNavClick = (label) => {
    if (label === 'Ajustes') {
      setAjustesOpen((prev) => !prev)
    } else if (CLICKABLE_TABS.has(label)) {
      setActiveTab(label)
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

      <nav className="empresa-sidebar__nav" aria-label="Menu principal">
        {NAV_ITEMS.map((item) => (
          <div key={item.label} className="empresa-sidebar__nav-item">
            <button
              type="button"
              className={`empresa-sidebar__link${activeTab === item.label ? ' is-active' : ''}`}
              onClick={() => handleNavClick(item.label)}
              aria-expanded={item.label === 'Ajustes' ? ajustesOpen : undefined}
            >
              <img className="empresa-sidebar__icon" src={item.icon} alt="" aria-hidden="true" />
              <span>{item.label}</span>
              {item.label === 'Mis Candidaturas' && candidaturasCount > 0 ? (
                <span className="badge text-bg-primary ms-auto">{candidaturasCount}</span>
              ) : null}
              {item.label === 'Notificaciones' && notificacionesCount > 0 ? (
                <span className="badge text-bg-danger ms-auto">{notificacionesCount}</span>
              ) : null}
              {item.label === 'Ajustes' ? (
                <span
                  className="empresa-sidebar__chevron"
                  style={{
                    transform: ajustesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                  aria-hidden="true"
                >▾</span>
              ) : null}
            </button>

            {item.label === 'Ajustes' && ajustesOpen && (
              <div className="empresa-sidebar__dropdown">
                <button type="button" className="empresa-sidebar__dropdown-item" onClick={() => setTema(toggleTheme())}>
                  {tema === 'dark' ? '☀ Modo claro' : '☾ Modo oscuro'}
                </button>
                <button type="button" className="empresa-sidebar__dropdown-item">
                  Configuración de Cuenta
                </button>
                <button type="button" className="empresa-sidebar__dropdown-item">
                  Ayuda y Soporte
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