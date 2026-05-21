import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getTheme, toggleTheme } from '../../services/theme'
import logoSrc from '../../assets/logo.jfif'
import iconCandidatos from '../../assets/silueta-de-multiples-usuarios.png'
import iconNotificaciones from '../../assets/notificacion.png'
import iconAjustes from '../../assets/ajustes.png'

const NAV_ITEMS = [
  { label: 'Alumnos',      icon: iconCandidatos,     tab: 'alumnos'     },
  { label: 'Convenios',    icon: iconCandidatos,     tab: 'convenios'   },
  { label: 'Seguimiento',  icon: iconNotificaciones, tab: 'seguimiento' },
  { label: 'Estadísticas', icon: iconAjustes,        tab: 'graficas'    },
  { label: 'Ajustes',      icon: iconAjustes,        tab: null          },
]

function CentroSidebar({ activeTab, onTabChange, alumnosCount = 0 }) {
  const [ajustesOpen, setAjustesOpen] = useState(false)
  const [tema, setTema] = useState(getTheme())

  const handleNavClick = (item) => {
    if (item.label === 'Ajustes') {
      setAjustesOpen((prev) => !prev)
    } else {
      onTabChange(item.tab)
      setAjustesOpen(false)
    }
  }

  return (
    <aside className="empresa-sidebar centro-sidebar">
      <div className="empresa-sidebar__brand">
        <div className="empresa-sidebar__logo">
          <Link to="/"><img src={logoSrc} alt="DualConnect" /></Link>
        </div>
        <p className="empresa-sidebar__title">DualConnect</p>
      </div>

      <nav className="empresa-sidebar__nav" aria-label="Menu principal de centro">
        {NAV_ITEMS.map((item) => (
          <div key={item.label} className="empresa-sidebar__nav-item">
            <button
              type="button"
              className={`empresa-sidebar__link${activeTab === item.tab ? ' is-active' : ''}`}
              onClick={() => handleNavClick(item)}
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
                  style={{ transform: ajustesOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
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
