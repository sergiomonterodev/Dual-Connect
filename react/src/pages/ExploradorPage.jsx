import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import dualConnectLogo from '../assets/logo-texto.jfif'

const FILTROS_VACIOS = { ciclo: '', modalidad: '', municipio: '' }

function ExploradorPage() {
  const [activeTab, setActiveTab] = useState('vacantes')

  const [vacantes, setVacantes] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [loadingVacantes, setLoadingVacantes] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  const [centros, setCentros] = useState([])
  const [empresas, setEmpresas] = useState([])
  const [loadingDirectorio, setLoadingDirectorio] = useState(false)
  const [filtroCentroMunicipio, setFiltroCentroMunicipio] = useState('')
  const [filtroEmpresaMunicipio, setFiltroEmpresaMunicipio] = useState('')
  const directorioLoaded = useRef(false)

  const ciclosDisponibles = [...new Set(vacantes.map((v) => v.ciclo))].filter(Boolean)
  const modalidadesDisponibles = [...new Set(vacantes.map((v) => v.modalidad))].filter(Boolean)
  const municipiosDisponibles = [...new Set(vacantes.map((v) => v.municipio))].filter(Boolean)

  const municipiosCentros = [...new Set(centros.map((c) => c.municipio))].filter(Boolean).sort()
  const municipiosEmpresas = [...new Set(empresas.map((e) => e.municipio))].filter(Boolean).sort()

  const centrosFiltrados = filtroCentroMunicipio
    ? centros.filter((c) => c.municipio === filtroCentroMunicipio)
    : centros

  const empresasFiltradas = filtroEmpresaMunicipio
    ? empresas.filter((e) => e.municipio === filtroEmpresaMunicipio)
    : empresas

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
  }, [activeTab, loadingVacantes, vacantes, loadingDirectorio, centrosFiltrados, empresasFiltradas, filtroCentroMunicipio, filtroEmpresaMunicipio])

  useEffect(() => {
    let active = true
    setLoadingVacantes(true)

    const params = {}
    if (filtros.ciclo) params.ciclo = filtros.ciclo
    if (filtros.modalidad) params.modalidad = filtros.modalidad
    if (filtros.municipio) params.municipio = filtros.municipio

    api.get('/explorador/vacantes', { params })
      .then((res) => { if (active) setVacantes(res.data.vacantes) })
      .catch(() => { if (active) setVacantes([]) })
      .finally(() => { if (active) setLoadingVacantes(false) })

    return () => { active = false }
  }, [filtros])

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if ((tab === 'centros' || tab === 'empresas') && !directorioLoaded.current) {
      directorioLoaded.current = true
      setLoadingDirectorio(true)
      api.get('/explorador/directorio')
        .then((res) => {
          setCentros(res.data.centros || [])
          setEmpresas(res.data.empresas || [])
        })
        .catch(() => {
          setCentros([])
          setEmpresas([])
        })
        .finally(() => setLoadingDirectorio(false))
    }
  }

  const handleFiltroChange = (e) => {
    const { name, value } = e.target
    setFiltros((prev) => ({ ...prev, [name]: value }))
    setExpandedId(null)
  }

  const hayFiltros = filtros.ciclo || filtros.modalidad || filtros.municipio
  const getRevealDelayClass = (index) => {
    const delays = ['', 'reveal--delay-1', 'reveal--delay-2', 'reveal--delay-3']
    return delays[index % delays.length]
  }

  return (
    <div className="explorador-page">
      <header className="login-topbar">
        <div className="brand-wrap">
          <Link to="/"><img className="brand-logo" src={dualConnectLogo} alt="DualConnect" /></Link>
        </div>
        <nav className="explorador-nav">
          <Link to="/login" className="explorador-nav__link">Iniciar sesión</Link>
          <Link to="/register" className="explorador-nav__link explorador-nav__link--cta">Registrarse</Link>
        </nav>
      </header>

      <main className="explorador-main">
        <section className="explorador-hero reveal">
          <h1>Explorador de Prácticas</h1>
          <p>Consulta vacantes y centros colaboradores sin necesidad de registrarte.</p>
        </section>

        <nav aria-label="Secciones del explorador" className="reveal reveal--delay-1">
          <div className="nav nav-tabs mb-3">
            <button
              type="button"
              className={`nav-link ${activeTab === 'vacantes' ? 'active' : ''}`}
              onClick={() => handleTabChange('vacantes')}
            >
              Vacantes abiertas
            </button>
            <button
              type="button"
              className={`nav-link ${activeTab === 'centros' ? 'active' : ''}`}
              onClick={() => handleTabChange('centros')}
            >
              Centros
            </button>
            <button
              type="button"
              className={`nav-link ${activeTab === 'empresas' ? 'active' : ''}`}
              onClick={() => handleTabChange('empresas')}
            >
              Empresas
            </button>
          </div>
        </nav>

        {activeTab === 'vacantes' && (
          <div className="explorador-content">
            <div className="alumno-filtros reveal reveal--delay-1">
              <div className="alumno-filtros__selects">
                <select name="ciclo" className="form-select form-select-sm" value={filtros.ciclo} onChange={handleFiltroChange}>
                  <option value="">Todos los ciclos</option>
                  {ciclosDisponibles.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select name="modalidad" className="form-select form-select-sm" value={filtros.modalidad} onChange={handleFiltroChange}>
                  <option value="">Todas las modalidades</option>
                  {modalidadesDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                <select name="municipio" className="form-select form-select-sm" value={filtros.municipio} onChange={handleFiltroChange}>
                  <option value="">Todos los municipios</option>
                  {municipiosDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              {!loadingVacantes && (
                <div className="alumno-filtros__meta">
                  <span className="alumno-filtros__count">
                    {vacantes.length} vacante{vacantes.length !== 1 ? 's' : ''} disponible{vacantes.length !== 1 ? 's' : ''}
                  </span>
                  {hayFiltros && (
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setFiltros(FILTROS_VACIOS)}>
                      Limpiar filtros
                    </button>
                  )}
                </div>
              )}
            </div>

            {loadingVacantes ? (
              <p className="text-muted fst-italic py-2">Cargando vacantes...</p>
            ) : vacantes.length === 0 ? (
              <p className="text-muted fst-italic py-2">No hay vacantes disponibles con esos filtros.</p>
            ) : (
              <div className="explorador-list">
                {vacantes.map((vacante, index) => (
                  <article key={vacante.id} className={`explorador-card reveal ${getRevealDelayClass(index)}`}>
                    <div className="explorador-card__body">
                      <div className="alumno-vacante__empresa-row">
                        {vacante.empresa_logo_url ? (
                          <img
                            className="alumno-vacante__empresa-logo"
                            src={vacante.empresa_logo_url}
                            alt={`Logo de ${vacante.empresa}`}
                          />
                        ) : (
                          <span className="alumno-vacante__empresa-fallback" aria-hidden="true">
                            {vacante.empresa?.slice(0, 2)?.toUpperCase() || 'EM'}
                          </span>
                        )}
                        <h2>{vacante.titulo}</h2>
                      </div>
                      <p className="explorador-card__meta">
                        {vacante.empresa} · {vacante.sector} · {vacante.municipio}
                      </p>
                      <p className="explorador-card__meta">
                        {vacante.ciclo} · {vacante.modalidad} · {vacante.num_plazas} plaza{vacante.num_plazas !== 1 ? 's' : ''}
                      </p>
                      {expandedId === vacante.id && (
                        <p className="explorador-card__desc">{vacante.descripcion || 'Sin descripción.'}</p>
                      )}
                    </div>
                    <div className="explorador-card__actions">
                      <button
                        type="button"
                        className="btn btn-link p-0 btn-sm"
                        onClick={() => setExpandedId((prev) => (prev === vacante.id ? null : vacante.id))}
                      >
                        {expandedId === vacante.id ? 'Ocultar' : 'Ver descripción'}
                      </button>
                      <Link to="/login" className="btn btn-primary btn-sm explorador-card__login-btn">
                        Inscribirme
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'centros' && (
          <div className="explorador-content">
            <div className="explorador-directorio__filtro reveal reveal--delay-1">
              <select
                className="form-select form-select-sm"
                style={{ maxWidth: '220px' }}
                value={filtroCentroMunicipio}
                onChange={(e) => setFiltroCentroMunicipio(e.target.value)}
              >
                <option value="">Todos los municipios</option>
                {municipiosCentros.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              {!loadingDirectorio && (
                <span className="alumno-filtros__count">
                  {centrosFiltrados.length} centro{centrosFiltrados.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {loadingDirectorio ? (
              <p className="text-muted fst-italic py-2">Cargando directorio...</p>
            ) : centrosFiltrados.length === 0 ? (
              <p className="text-muted fst-italic py-2">No hay centros disponibles.</p>
            ) : (
              <div className="explorador-list">
                {centrosFiltrados.map((centro, index) => (
                  <article key={centro.id} className={`explorador-centro-card reveal ${getRevealDelayClass(index)}`}>
                    <div className="explorador-centro-card__header">
                      <div>
                        <div className="alumno-vacante__empresa-row" style={{ marginBottom: '4px' }}>
                          {centro.logo_url ? (
                            <img
                              className="alumno-vacante__empresa-logo"
                              src={centro.logo_url}
                              alt={`Logo de ${centro.nombre}`}
                            />
                          ) : (
                            <span className="alumno-vacante__empresa-fallback" aria-hidden="true">
                              {centro.nombre?.slice(0, 2)?.toUpperCase() || 'CE'}
                            </span>
                          )}
                          <h2>{centro.nombre}</h2>
                        </div>
                        <p className="explorador-card__meta">{centro.municipio} · {centro.codigo}</p>
                      </div>
                      <div className="explorador-centro-card__counts">
                        <span>{centro.empresas.length} empresa{centro.empresas.length !== 1 ? 's' : ''}</span>
                        <span>{centro.ciclos.length} ciclo{centro.ciclos.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    {centro.ciclos.length > 0 && (
                      <div className="explorador-centro-card__ciclos">
                        {centro.ciclos.map((ciclo) => (
                          <span key={ciclo} className="badge text-bg-secondary me-1">{ciclo}</span>
                        ))}
                      </div>
                    )}

                    {centro.empresas.length > 0 && (
                      <ul className="explorador-centro-card__empresas">
                        {centro.empresas.map((empresa, i) => (
                          <li key={i} className="explorador-empresa-item">
                            <strong>{empresa.nombre}</strong>
                            <span>{empresa.sector} · {empresa.municipio}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {centro.empresas.length === 0 && centro.ciclos.length === 0 && (
                      <p className="explorador-card__meta" style={{ marginTop: '10px' }}>Sin datos de colaboración aún.</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'empresas' && (
          <div className="explorador-content">
            <div className="explorador-directorio__filtro reveal reveal--delay-1">
              <select
                className="form-select form-select-sm"
                style={{ maxWidth: '220px' }}
                value={filtroEmpresaMunicipio}
                onChange={(e) => setFiltroEmpresaMunicipio(e.target.value)}
              >
                <option value="">Todos los municipios</option>
                {municipiosEmpresas.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              {!loadingDirectorio && (
                <span className="alumno-filtros__count">
                  {empresasFiltradas.length} empresa{empresasFiltradas.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {loadingDirectorio ? (
              <p className="text-muted fst-italic py-2">Cargando empresas...</p>
            ) : empresasFiltradas.length === 0 ? (
              <p className="text-muted fst-italic py-2">No hay empresas disponibles.</p>
            ) : (
              <div className="explorador-list">
                {empresasFiltradas.map((empresa, index) => (
                  <article key={empresa.id} className={`explorador-centro-card reveal ${getRevealDelayClass(index)}`}>
                    <div className="explorador-centro-card__header">
                      <div>
                        <div className="alumno-vacante__empresa-row" style={{ marginBottom: '4px' }}>
                          {empresa.logo_url ? (
                            <img
                              className="alumno-vacante__empresa-logo"
                              src={empresa.logo_url}
                              alt={`Logo de ${empresa.nombre}`}
                            />
                          ) : (
                            <span className="alumno-vacante__empresa-fallback" aria-hidden="true">
                              {empresa.nombre?.slice(0, 2)?.toUpperCase() || 'EM'}
                            </span>
                          )}
                          <h2>{empresa.nombre}</h2>
                        </div>
                        <p className="explorador-card__meta">{empresa.sector} · {empresa.municipio}</p>
                      </div>
                      <div className="explorador-centro-card__counts">
                        <span>{empresa.centros.length} centro{empresa.centros.length !== 1 ? 's' : ''}</span>
                        <span>{empresa.ciclos.length} ciclo{empresa.ciclos.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>

                    {empresa.ciclos.length > 0 && (
                      <div className="explorador-centro-card__ciclos">
                        {empresa.ciclos.map((ciclo) => (
                          <span key={ciclo} className="badge text-bg-secondary me-1">{ciclo}</span>
                        ))}
                      </div>
                    )}

                    {empresa.centros.length > 0 && (
                      <ul className="explorador-centro-card__empresas">
                        {empresa.centros.map((centroNombre) => (
                          <li key={centroNombre} className="explorador-empresa-item">
                            <strong>{centroNombre}</strong>
                            <span>Centro colaborador</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default ExploradorPage
