import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { clearSession, getUser } from '../services/auth'
import AlumnoDashboard from '../components/dashboard/AlumnoDashboard'
import CentroDashboard from '../components/dashboard/CentroDashboard'
import EmpresaSidebar from '../components/EmpresaSidebar'

function buildGreeting() {
  const hour = new Date().getHours()

  if (hour < 12) {
    return 'Buenos dias'
  }

  if (hour < 20) {
    return 'Buenas tardes'
  }

  return 'Buenas noches'
}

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

function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getUser())
  const [vacantes, setVacantes] = useState([])
  const [candidatos, setCandidatos] = useState([])
  const [candidaturas, setCandidaturas] = useState([])
  const [alumnoPerfil, setAlumnoPerfil] = useState(null)
  const [alumnoVacantes, setAlumnoVacantes] = useState([])
  const [centroResumen, setCentroResumen] = useState(null)
  const [centroAlumnos, setCentroAlumnos] = useState([])
  const [applyingVacancyId, setApplyingVacancyId] = useState(null)
  const [updatingCandidaturaId, setUpdatingCandidaturaId] = useState(null)
  const [activeEmpresaTab, setActiveEmpresaTab] = useState('vacantes')
  const [expandedVacancyCandidatesId, setExpandedVacancyCandidatesId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadData = async () => {
      try {
        setError('')
        const meRes = await api.get('/me')
        const currentUser = meRes.data.user

        if (!active) {
          return
        }

        setUser(currentUser)

        if (currentUser?.rol === 'empresa') {
          const dashRes = await api.get('/empresa/dashboard')
          if (!active) {
            return
          }

          setVacantes(dashRes.data.vacantes)
          setCandidatos(dashRes.data.candidatos_recomendados)
          setCandidaturas(dashRes.data.candidaturas_recientes)
          setAlumnoPerfil(null)
          setAlumnoVacantes([])
          setCentroResumen(null)
          setCentroAlumnos([])
        } else if (currentUser?.rol === 'alumno') {
          const alumnoRes = await api.get('/alumno/dashboard')
          if (!active) {
            return
          }

          setAlumnoPerfil(alumnoRes.data.perfil)
          setCandidaturas(alumnoRes.data.mis_candidaturas)
          setAlumnoVacantes(alumnoRes.data.vacantes_sugeridas)
          setVacantes([])
          setCandidatos([])
          setCentroResumen(null)
          setCentroAlumnos([])
        } else if (currentUser?.rol === 'centro') {
          const centroRes = await api.get('/centro/dashboard')
          if (!active) {
            return
          }

          setCentroResumen(centroRes.data.resumen)
          setCentroAlumnos(centroRes.data.alumnos_recientes)
          setVacantes([])
          setCandidatos([])
          setCandidaturas([])
          setAlumnoPerfil(null)
          setAlumnoVacantes([])
        } else {
          setVacantes([])
          setCandidatos([])
          setCandidaturas([])
          setAlumnoPerfil(null)
          setAlumnoVacantes([])
          setCentroResumen(null)
          setCentroAlumnos([])
        }
      } catch (requestError) {
        if (requestError?.response?.status === 401) {
          clearSession()
          navigate('/login', { replace: true })
        } else {
          setError(requestError?.response?.data?.message || 'No se pudieron cargar los datos del dashboard.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [navigate])

  const handleLogout = async () => {
    try {
      await api.post('/logout')
    } catch {
      // Si el token ya expiró, igualmente se limpia sesión local.
    } finally {
      clearSession()
      navigate('/login', { replace: true })
    }
  }

  const handleApplyToVacancy = async (vacanteId) => {
    try {
      setApplyingVacancyId(vacanteId)
      setError('')
      const response = await api.post(`/alumno/vacantes/${vacanteId}/candidaturas`)
      const nuevaCandidatura = response.data.candidatura

      setCandidaturas((current) => [nuevaCandidatura, ...current])
      setAlumnoVacantes((current) => current.map((vacante) => {
        if (vacante.id !== vacanteId) {
          return vacante
        }

        return {
          ...vacante,
          aplicada: true,
          candidaturas: (vacante.candidaturas ?? 0) + 1,
        }
      }))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo enviar la candidatura.')
    } finally {
      setApplyingVacancyId(null)
    }
  }

  const handleApplicationStatusChange = async (candidaturaId, estado) => {
    try {
      setUpdatingCandidaturaId(candidaturaId)
      setError('')
      await api.patch(`/empresa/candidaturas/${candidaturaId}`, { estado })
      setCandidaturas((current) => current.map((application) => (
        application.id === candidaturaId
          ? { ...application, estado }
          : application
      )))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar la candidatura.')
    } finally {
      setUpdatingCandidaturaId(null)
    }
  }

  const toggleVacancyCandidates = (vacancyId) => {
    setExpandedVacancyCandidatesId((current) => (current === vacancyId ? null : vacancyId))
  }

  const userName = user?.nombre || 'Empresa'
  const userRole = user?.rol || 'usuario'
  const greeting = buildGreeting()
  const initials = initialsFromName(userName)

  if (userRole === 'centro') {
    return (
      <CentroDashboard
        userName={userName}
        greeting={greeting}
        loading={loading}
        error={error}
        resumen={centroResumen}
        alumnos={centroAlumnos}
        onLogout={handleLogout}
      />
    )
  }

  if (userRole === 'alumno') {
    return (
      <AlumnoDashboard
        userName={userName}
        greeting={greeting}
        loading={loading}
        error={error}
        perfil={alumnoPerfil}
        candidaturas={candidaturas}
        vacantes={alumnoVacantes}
        onLogout={handleLogout}
        onApplyToVacancy={handleApplyToVacancy}
        applyingVacancyId={applyingVacancyId}
      />
    )
  }

  if (userRole !== 'empresa') {
    return (
      <div className="dashboard-page">
        <main className="login-main">
          <section className="login-panel" aria-label="Panel de usuario">
            <h1>Hola, {userName}</h1>
            <p>{greeting}</p>
            <p>Has iniciado sesión como {userRole}.</p>
            {error && <p className="error-box">{error}</p>}
            <button type="button" className="login-button" onClick={handleLogout}>Cerrar sesión</button>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="dashboard-page dashboard-page--empresa">
      <EmpresaSidebar vacantesCount={vacantes.length} onLogout={handleLogout} />

      <div className="empresa-shell">
        <header className="empresa-topbar">
          <div className="empresa-search">
            <span aria-hidden="true">⌕</span>
            <input type="text" placeholder="Buscar" aria-label="Buscar" />
            <span aria-hidden="true">▾</span>
          </div>

          <div className="empresa-topbar__actions">
            <button type="button" className="empresa-topbar__icon" aria-label="Busqueda">⌕</button>
            <button type="button" className="empresa-topbar__icon" aria-label="Panel">▣</button>
            <button type="button" className="empresa-topbar__icon empresa-topbar__icon--badge" aria-label="Alertas">3</button>
            <button type="button" className="empresa-topbar__icon empresa-topbar__icon--dot" aria-label="Mensajes">✉</button>
            <div className="empresa-avatar empresa-avatar--topbar">{initials}</div>
          </div>
        </header>

        <main className="empresa-dashboard">
          <section className="empresa-dashboard__hero">
            <div>
              <h1>Hola, {userName} <span aria-hidden="true">👋</span></h1>
              <p>{greeting}</p>
            </div>
          </section>

          {error && <p className="error-box">{error}</p>}

          <section className="role-tabs role-tabs--empresa" aria-label="Secciones del dashboard de empresa">
            <button
              type="button"
              className={`role-tab ${activeEmpresaTab === 'vacantes' ? 'is-active' : ''}`}
              onClick={() => setActiveEmpresaTab('vacantes')}
            >
              Vacantes Activas
            </button>
            <button
              type="button"
              className={`role-tab ${activeEmpresaTab === 'historial' ? 'is-active' : ''}`}
              onClick={() => setActiveEmpresaTab('historial')}
            >
              Historial de Colaboraciones
            </button>
            <button
              type="button"
              className={`role-tab ${activeEmpresaTab === 'candidatos' ? 'is-active' : ''}`}
              onClick={() => setActiveEmpresaTab('candidatos')}
            >
              Candidatos Recomendados
            </button>
            <button
              type="button"
              className={`role-tab ${activeEmpresaTab === 'candidaturas' ? 'is-active' : ''}`}
              onClick={() => setActiveEmpresaTab('candidaturas')}
            >
              Candidaturas Recientes
            </button>
          </section>

          <div className="empresa-dashboard__grid role-grid role-grid--empresa">
            <div className="empresa-dashboard__column empresa-dashboard__column--main">
              {activeEmpresaTab === 'vacantes' && (
                <section className="empresa-panel">
                  <div className="empresa-panel__header">
                    <h2>Vacantes Activas</h2>
                  </div>

                  <div className="empresa-card-grid empresa-card-grid--vacancies">
                    {loading ? (
                      <p className="empresa-empty-state">Cargando vacantes...</p>
                    ) : vacantes.length === 0 ? (
                      <p className="empresa-empty-state">No tienes vacantes publicadas aún.</p>
                    ) : vacantes.map((vacancy) => (
                      <article key={vacancy.id} className="empresa-vacancy-card">
                        <div className="empresa-vacancy-card__top">
                          <div className="empresa-vacancy-card__icon">▣</div>
                          <div>
                            <h3>{vacancy.titulo}</h3>
                            <p>{vacancy.municipio} · {vacancy.modalidad}</p>
                          </div>
                          <span className={`empresa-estado-pill empresa-estado-pill--${vacancy.estado?.toLowerCase().replace(' ', '-')}`}>{vacancy.estado}</span>
                        </div>

                        <div className="empresa-vacancy-card__meta">
                          <span>Ciclo: {vacancy.ciclo}</span>
                          <div className="empresa-dots" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                            <span />
                          </div>
                        </div>

                        <div className="empresa-vacancy-card__footer">
                          <span className="empresa-candidate-count">{vacancy.candidaturas} candidatura{vacancy.candidaturas !== 1 ? 's' : ''}</span>
                          <button
                            type="button"
                            className="empresa-cta empresa-cta--blue"
                            onClick={() => toggleVacancyCandidates(vacancy.id)}
                          >
                            {expandedVacancyCandidatesId === vacancy.id ? 'Ocultar candidatos' : 'Ver candidatos'}
                          </button>
                        </div>

                        {expandedVacancyCandidatesId === vacancy.id && (
                          <div className="empresa-vacancy-candidates">
                            {vacancy.inscritos?.length ? vacancy.inscritos.map((inscrito) => (
                              <article key={inscrito.id} className="empresa-vacancy-candidate-item">
                                <div className="empresa-avatar empresa-avatar--application">{initialsFromName(inscrito.nombre)}</div>
                                <div>
                                  <h4>{inscrito.nombre}</h4>
                                  <p>{inscrito.fecha}</p>
                                </div>
                                <span className={`empresa-estado-pill empresa-estado-pill--${inscrito.estado?.toLowerCase().replace(' ', '-')}`}>{inscrito.estado}</span>
                              </article>
                            )) : (
                              <p className="empresa-empty-state">No hay candidatos inscritos en esta vacante.</p>
                            )}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>

                  <button type="button" className="empresa-inline-link">Gestionar vacantes</button>
                </section>
              )}

              {activeEmpresaTab === 'historial' && (
                <section className="empresa-panel empresa-panel--compact">
                  <div className="empresa-panel__header">
                    <h2>Historial de Colaboraciones</h2>
                  </div>

                  {loading ? (
                    <p className="empresa-empty-state">Cargando...</p>
                  ) : vacantes.length === 0 ? (
                    <p className="empresa-empty-state">Sin historial aún.</p>
                  ) : vacantes.slice(0, 6).map((v) => (
                    <article key={v.id} className="empresa-side-card">
                      <div className="empresa-side-card__icon">⚲</div>
                      <div>
                        <h3>{v.titulo}</h3>
                        <p>{v.ciclo}</p>
                        <span>{v.municipio} · {v.modalidad}</span>
                      </div>
                    </article>
                  ))}

                  <button type="button" className="empresa-secondary-link">Ver Historial</button>
                </section>
              )}

              {activeEmpresaTab === 'candidatos' && (
                <section className="empresa-panel">
                  <div className="empresa-panel__header">
                    <h2>Candidatos Recomendados</h2>
                  </div>

                  <div className="empresa-card-grid empresa-card-grid--candidates">
                    {loading ? (
                      <p className="empresa-empty-state">Cargando candidatos...</p>
                    ) : candidatos.length === 0 ? (
                      <p className="empresa-empty-state">No hay candidatos disponibles.</p>
                    ) : candidatos.map((candidate) => (
                      <article key={candidate.id} className="empresa-candidate-card">
                        <div className="empresa-candidate-card__top">
                          <div className="empresa-avatar empresa-avatar--candidate">{initialsFromName(candidate.nombre)}</div>
                          <div>
                            <h3>{candidate.nombre}</h3>
                            <p>Ciclo: {candidate.ciclo}</p>
                          </div>
                        </div>

                        <p className="empresa-candidate-card__meta">
                          <strong>{candidate.municipio}</strong> &nbsp;Disponibilidad: {candidate.disponibilidad}
                        </p>

                        <div className="empresa-vacancy-card__footer">
                          <button type="button" className="empresa-cta empresa-cta--blue">Ver Perfil</button>
                        </div>
                      </article>
                    ))}
                  </div>

                  <button type="button" className="empresa-inline-link">Gestionar vacantes</button>
                </section>
              )}

              {activeEmpresaTab === 'candidaturas' && (
                <section className="empresa-panel empresa-panel--compact">
                  <div className="empresa-panel__header">
                    <h2>Candidaturas Recientes</h2>
                  </div>

                  <div className="empresa-application-list">
                    {loading ? (
                      <p className="empresa-empty-state">Cargando...</p>
                    ) : candidaturas.length === 0 ? (
                      <p className="empresa-empty-state">No hay candidaturas recientes.</p>
                    ) : candidaturas.map((application) => (
                      <article key={application.id} className="empresa-application-item">
                        <div className="empresa-avatar empresa-avatar--application">{initialsFromName(application.candidato)}</div>
                        <div className="empresa-application-item__body">
                          <h3>{application.candidato}</h3>
                          <p>{application.vacante} ({application.municipio} · {application.modalidad})</p>
                          <div className="empresa-application-item__actions">
                            <span className={`empresa-estado-pill empresa-estado-pill--${application.estado?.toLowerCase().replace(' ', '-')}`}>{application.estado}</span>
                            <button
                              type="button"
                              className="empresa-cta empresa-cta--green"
                              onClick={() => handleApplicationStatusChange(application.id, 'Aceptada')}
                              disabled={updatingCandidaturaId === application.id || application.estado === 'Aceptada'}
                            >
                              Aceptar
                            </button>
                            <button
                              type="button"
                              className="empresa-cta empresa-cta--blue"
                              onClick={() => handleApplicationStatusChange(application.id, 'Rechazada')}
                              disabled={updatingCandidaturaId === application.id || application.estado === 'Rechazada'}
                            >
                              Rechazar
                            </button>
                          </div>
                        </div>
                        <span>{application.fecha}</span>
                      </article>
                    ))}
                  </div>

                  <button type="button" className="empresa-secondary-link">Ver todas</button>
                </section>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardPage
