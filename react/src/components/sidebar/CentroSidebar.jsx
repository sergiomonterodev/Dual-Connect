import { useState } from 'react'
import { getTheme, toggleTheme } from '../../services/theme'
import logoSrc from '../../assets/logo.jfif'
import iconInicio from '../../assets/casa.png'
import iconCandidatos from '../../assets/silueta-de-multiples-usuarios.png'
import iconNotificaciones from '../../assets/notificacion.png'
import iconAjustes from '../../assets/ajustes.png'

const NAV_ITEMS = [
  { label: 'Inicio', icon: iconInicio },
  { label: 'Alumnos', icon: iconCandidatos },
  { label: 'Seguimiento', icon: iconNotificaciones },
  { label: 'Ajustes', icon: iconAjustes },
]

const CLICKABLE_TABS = new Set(['Inicio', 'Alumnos', 'Seguimiento'])

function CentroSidebar({ alumnosCount = 0 }) {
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
    <aside className="empresa-sidebar centro-sidebar">
      <div className="empresa-sidebar__brand">
        <div className="empresa-sidebar__logo">
          <img src={logoSrc} alt="DualConnect" />
        </div>
        <p className="empresa-sidebar__title">DualConnect</p>
      </div>

      <nav className="empresa-sidebar__nav" aria-label="Menu principal de centro">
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
              {item.label === 'Alumnos' && alumnosCount > 0 ? (
                <span className="badge text-bg-primary ms-auto">{alumnosCount}</span>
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
                  Preferencias del panel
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

export default CentroSidebar