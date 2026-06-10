import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getTheme, toggleTheme } from '../../services/theme'
import logoSrc from '../../assets/logo.jpg'
import iconInicio from '../../assets/casa.png'
import iconCandidatos from '../../assets/silueta-de-multiples-usuarios.png'
import iconVacantes from '../../assets/vacante-de-trabajo.png'
import iconAjustes from '../../assets/ajustes.png'

const NAV_ITEMS = [
  { label: 'Inicio',        icon: iconInicio,     tab: 'vacantes'      },
  { label: 'Crear Vacante', icon: iconVacantes,   tab: 'crear-vacante' },
  { label: 'Candidatos',    icon: iconCandidatos, tab: 'candidatos'    },
  { label: 'Estadísticas',  icon: iconAjustes,    tab: 'graficas'      },
  { label: 'Ajustes',       icon: iconAjustes,    tab: null            },
]

function EmpresaSidebar({ activeTab, onTabChange, vacantesCount = 0, onLogout }) {
  const navigate = useNavigate()
  const [ajustesOpen, setAjustesOpen] = useState(false)
  const ajustesTabs = ['configuracion-cuenta', 'ayuda-soporte']

  const handleNavClick = (item) => {
    if (item.label === 'Ajustes') {
      setAjustesOpen((prev) => !prev)
    } else {
      onTabChange(item.tab)
      setAjustesOpen(false)
    }
  }

  return (
    <aside className="empresa-sidebar">
      <div className="empresa-sidebar__brand">
        <div className="empresa-sidebar__logo">
          <Link to="/"><img src={logoSrc} alt="DualConnect" /></Link>
        </div>
        <p className="empresa-sidebar__title">DualConnect</p>
      </div>

      <nav className="empresa-sidebar__nav" aria-label="Menu principal">
        {NAV_ITEMS.map((item) => (
          <div key={item.label} className="empresa-sidebar__nav-item">
            {(() => {
              const isAjustesItem = item.label === 'Ajustes'
              const isItemActive = isAjustesItem
                ? ajustesTabs.includes(activeTab)
                : item.label === 'Inicio'
                  ? activeTab === 'vacantes' || activeTab === 'vacantes-cerradas'
                  : activeTab === item.tab

              return (
            <button
              type="button"
              className={`empresa-sidebar__link${isItemActive ? ' is-active' : ''}`}
              onClick={() => handleNavClick(item)}
              aria-expanded={item.label === 'Ajustes' ? ajustesOpen : undefined}
            >
              <img className="empresa-sidebar__icon" src={item.icon} alt="" aria-hidden="true" />
              <span>{item.label}</span>
              {item.label === 'Inicio' && vacantesCount > 0 ? (
                <span className="badge text-bg-primary ms-auto">{vacantesCount}</span>
              ) : null}
              {item.label === 'Ajustes' ? (
                <span
                  className="empresa-sidebar__chevron"
                  style={{ transform: ajustesOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  aria-hidden="true"
                >▾</span>
              ) : null}
            </button>
              )
            })()}

            {item.label === 'Ajustes' && ajustesOpen && (
              <div className="empresa-sidebar__dropdown">
                <button
                  type="button"
                  className="empresa-sidebar__dropdown-item"
                  onClick={() => {
                    onTabChange('configuracion-cuenta')
                    setAjustesOpen(false)
                  }}
                >
                  Configuración de Cuenta
                </button>
                <button
                  type="button"
                  className="empresa-sidebar__dropdown-item"
                  onClick={() => {
                    onTabChange('ayuda-soporte')
                    setAjustesOpen(false)
                  }}
                >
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

export default EmpresaSidebar
