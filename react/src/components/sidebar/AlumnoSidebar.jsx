import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getTheme, toggleTheme } from '../../services/theme'
import logoSrc from '../../assets/logo.jpg'
import iconInicio from '../../assets/casa.png'
import iconVacantes from '../../assets/vacante-de-trabajo.png'
import iconDescubrir from '../../assets/icono-descubrir.png'
import iconGuardadas from '../../assets/icono-guardadas.png'
import iconPerfil from '../../assets/perfil.png'
import iconNotificaciones from '../../assets/notificacion.png'
import iconAjustes from '../../assets/ajustes.png'

const NAV_ITEMS = [
  { label: 'Inicio',             icon: iconInicio,         tab: 'inicio'         },
  { label: 'Descubrir',          icon: iconDescubrir,      tab: 'descubrir'      },
  { label: 'Mis Candidaturas',   icon: iconVacantes,       tab: 'candidaturas'   },
  { label: 'Vacantes Guardadas', icon: iconGuardadas,      tab: 'guardadas'      },
  { label: 'Diario',             icon: iconPerfil,         tab: 'diario'         },
  { label: 'Notificaciones',     icon: iconNotificaciones, tab: 'notificaciones' },
  { label: 'Ajustes',            icon: iconAjustes,        tab: null             },
]

function AlumnoSidebar({ activeTab, onTabChange, candidaturasCount = 0, notificacionesCount = 0 }) {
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
    <aside className="empresa-sidebar alumno-sidebar">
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
              {item.label === 'Mis Candidaturas' && candidaturasCount > 0 ? (
                <span className="badge text-bg-primary ms-auto">{candidaturasCount}</span>
              ) : null}
              {item.label === 'Notificaciones' && notificacionesCount > 0 ? (
                <span className="badge text-bg-danger ms-auto">{notificacionesCount}</span>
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

export default AlumnoSidebar
