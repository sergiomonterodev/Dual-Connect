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

function formatDate(dateString) {
  if (!dateString) {
    return '-'
  }

  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getUser())
  const [vacantes, setVacantes] = useState([])
  const [ciclosEmpresa, setCiclosEmpresa] = useState([])
  const [candidatos, setCandidatos] = useState([])
  const [candidaturas, setCandidaturas] = useState([])
  const [alumnoPerfil, setAlumnoPerfil] = useState(null)
  const [alumnoVacantes, setAlumnoVacantes] = useState([])
  const [centroResumen, setCentroResumen] = useState(null)
  const [centroAlumnos, setCentroAlumnos] = useState([])
  const [applyingVacancyId, setApplyingVacancyId] = useState(null)
  const [updatingCandidaturaId, setUpdatingCandidaturaId] = useState(null)
  const [expandedManagedVacancyId, setExpandedManagedVacancyId] = useState(null)
  const [expandedCandidateDetailsId, setExpandedCandidateDetailsId] = useState(null)
  const [activeEmpresaTab, setActiveEmpresaTab] = useState('vacantes')
  const [creatingVacancy, setCreatingVacancy] = useState(false)
  const [editingVacancyId, setEditingVacancyId] = useState(null)
  const [updatingVacancy, setUpdatingVacancy] = useState(false)
  const [newVacancyForm, setNewVacancyForm] = useState({
    id_ciclo: '',
    titulo: '',
    descripcion: '',
    modalidad: 'Presencial',
    municipio: '',
    num_plazas: 1,
  })
  const [editVacancyForm, setEditVacancyForm] = useState({
    id_ciclo: '',
    titulo: '',
    descripcion: '',
    modalidad: 'Presencial',
    municipio: '',
    num_plazas: 1,
  })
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
          setCiclosEmpresa(dashRes.data.ciclos || [])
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
      setVacantes((current) => current.map((vacancy) => ({
        ...vacancy,
        inscritos: (vacancy.inscritos || []).map((inscrito) => (
          inscrito.id === candidaturaId
            ? { ...inscrito, estado }
            : inscrito
        )),
      })))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar la candidatura.')
    } finally {
      setUpdatingCandidaturaId(null)
    }
  }

  const toggleManagedVacancy = (vacancyId) => {
    setExpandedManagedVacancyId((current) => (current === vacancyId ? null : vacancyId))
    setExpandedCandidateDetailsId(null)
  }

  const toggleCandidateDetails = (candidaturaId) => {
    setExpandedCandidateDetailsId((current) => (current === candidaturaId ? null : candidaturaId))
  }

  const handleVacancyFormChange = (event) => {
    const { name, value } = event.target
    setNewVacancyForm((current) => ({
      ...current,
      [name]: name === 'num_plazas' ? Number(value) : value,
    }))
  }

  const handleCreateVacancy = async (event) => {
    event.preventDefault()

    try {
      setCreatingVacancy(true)
      setError('')
      const response = await api.post('/empresa/vacantes', newVacancyForm)
      setVacantes((current) => [response.data.vacante, ...current])
      setNewVacancyForm((current) => ({
        ...current,
        titulo: '',
        descripcion: '',
        num_plazas: 1,
      }))
      setActiveEmpresaTab('vacantes')
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo crear la vacante.')
    } finally {
      setCreatingVacancy(false)
    }
  }

  const handleStartEditVacancy = (vacancy) => {
    setError('')
    setEditingVacancyId(vacancy.id)
    setEditVacancyForm({
      id_ciclo: vacancy.id_ciclo || '',
      titulo: vacancy.titulo || '',
      descripcion: vacancy.descripcion || '',
      modalidad: vacancy.modalidad || 'Presencial',
      municipio: vacancy.municipio || '',
      num_plazas: vacancy.num_plazas || 1,
    })
  }

  const handleEditVacancyFormChange = (event) => {
    const { name, value } = event.target
    setEditVacancyForm((current) => ({
      ...current,
      [name]: name === 'num_plazas' ? Number(value) : value,
    }))
  }

  const handleUpdateVacancy = async (event) => {
    event.preventDefault()

    if (!editingVacancyId) {
      return
    }

    try {
      setUpdatingVacancy(true)
      setError('')
      const response = await api.patch(`/empresa/vacantes/${editingVacancyId}`, editVacancyForm)
      setVacantes((current) => current.map((vacancy) => (
        vacancy.id === editingVacancyId ? response.data.vacante : vacancy
      )))
      setEditingVacancyId(null)
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar la vacante.')
    } finally {
      setUpdatingVacancy(false)
    }
  }

  const handleCloseEditVacancyModal = () => {
    if (updatingVacancy) {
      return
    }

    setEditingVacancyId(null)
  }

  const userName = user?.nombre || 'Empresa'
  const userRole = user?.rol || 'usuario'
  const greeting = buildGreeting()
  const initials = initialsFromName(userName)
  const vacantesActivas = vacantes.filter((vacancy) => !vacancy.es_cerrada)
  const vacantesCerradas = vacantes.filter((vacancy) => vacancy.es_cerrada)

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
              className={`role-tab ${activeEmpresaTab === 'crear-vacante' ? 'is-active' : ''}`}
              onClick={() => setActiveEmpresaTab('crear-vacante')}
            >
              Crear Vacante
            </button>
            <button
              type="button"
              className={`role-tab ${activeEmpresaTab === 'vacantes-cerradas' ? 'is-active' : ''}`}
              onClick={() => setActiveEmpresaTab('vacantes-cerradas')}
            >
              Vacantes Cerradas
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
                    ) : vacantesActivas.length === 0 ? (
                      <p className="empresa-empty-state">No tienes vacantes publicadas aún.</p>
                    ) : vacantesActivas.map((vacancy) => (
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
                          <span>Cierra: {formatDate(vacancy.fecha_cierre)}</span>
                          <span>{vacancy.dias_restantes} dia{vacancy.dias_restantes === 1 ? '' : 's'} restantes</span>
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
                            onClick={() => handleStartEditVacancy(vacancy)}
                          >
                            {editingVacancyId === vacancy.id ? 'Editando...' : 'Editar vacante'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="empresa-inline-link"
                    onClick={() => setActiveEmpresaTab('vacantes-cerradas')}
                  >
                    Ver vacantes cerradas
                  </button>
                </section>
              )}

              {activeEmpresaTab === 'crear-vacante' && (
                <section className="empresa-panel empresa-panel--compact">
                  <div className="empresa-panel__header">
                    <h2>Crear Vacante</h2>
                  </div>

                  <form className="empresa-vacancy-form" onSubmit={handleCreateVacancy}>
                    <label>
                      Titulo
                      <input
                        name="titulo"
                        type="text"
                        value={newVacancyForm.titulo}
                        onChange={handleVacancyFormChange}
                        required
                      />
                    </label>

                    <label>
                      Ciclo
                      <select
                        name="id_ciclo"
                        value={newVacancyForm.id_ciclo}
                        onChange={handleVacancyFormChange}
                        required
                      >
                        <option value="">Selecciona un ciclo</option>
                        {ciclosEmpresa.map((ciclo) => (
                          <option key={ciclo.id} value={ciclo.id}>{ciclo.nombre}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Descripcion
                      <textarea
                        name="descripcion"
                        rows={4}
                        value={newVacancyForm.descripcion}
                        onChange={handleVacancyFormChange}
                        required
                      />
                    </label>

                    <div className="empresa-vacancy-form__row">
                      <label>
                        Modalidad
                        <select
                          name="modalidad"
                          value={newVacancyForm.modalidad}
                          onChange={handleVacancyFormChange}
                        >
                          <option value="Presencial">Presencial</option>
                          <option value="Remoto">Remoto</option>
                          <option value="Híbrido">Híbrido</option>
                        </select>
                      </label>

                      <label>
                        Municipio
                        <input
                          name="municipio"
                          type="text"
                          value={newVacancyForm.municipio}
                          onChange={handleVacancyFormChange}
                          required
                        />
                      </label>

                      <label>
                        Numero de plazas
                        <input
                          name="num_plazas"
                          type="number"
                          min="1"
                          max="20"
                          value={newVacancyForm.num_plazas}
                          onChange={handleVacancyFormChange}
                          required
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="empresa-cta empresa-cta--green"
                      disabled={creatingVacancy}
                    >
                      {creatingVacancy ? 'Creando vacante...' : 'Crear vacante'}
                    </button>
                  </form>
                </section>
              )}

              {activeEmpresaTab === 'vacantes-cerradas' && (
                <section className="empresa-panel empresa-panel--compact">
                  <div className="empresa-panel__header">
                    <h2>Vacantes Cerradas</h2>
                  </div>

                  {loading ? (
                    <p className="empresa-empty-state">Cargando vacantes cerradas...</p>
                  ) : vacantesCerradas.length === 0 ? (
                    <p className="empresa-empty-state">No tienes vacantes cerradas todavía.</p>
                  ) : (
                    <div className="empresa-management-list">
                      {vacantesCerradas.map((vacancy) => (
                        <article key={vacancy.id} className="empresa-management-card">
                          <header className="empresa-management-card__header">
                            <div>
                              <h3>{vacancy.titulo}</h3>
                              <p>{vacancy.ciclo} · {vacancy.municipio} · {vacancy.modalidad}</p>
                            </div>
                            <button
                              type="button"
                              className="empresa-cta empresa-cta--blue"
                              onClick={() => toggleManagedVacancy(vacancy.id)}
                            >
                              {expandedManagedVacancyId === vacancy.id ? 'Ocultar candidatos' : 'Ver candidatos'}
                            </button>
                          </header>

                          {expandedManagedVacancyId === vacancy.id && (!vacancy.inscritos?.length ? (
                            <p className="empresa-empty-state">Sin candidatos inscritos en esta vacante.</p>
                          ) : (
                            <div className="empresa-management-applications">
                              {vacancy.inscritos.map((inscrito) => (
                                <article key={inscrito.id} className="empresa-management-application">
                                  <div className="empresa-avatar empresa-avatar--application">{initialsFromName(inscrito.nombre)}</div>
                                  <div>
                                    <h4>{inscrito.nombre}</h4>
                                    <p>{inscrito.fecha}</p>
                                  </div>
                                  <span className={`empresa-estado-pill empresa-estado-pill--${inscrito.estado?.toLowerCase().replace(' ', '-')}`}>{inscrito.estado}</span>
                                  <div className="empresa-management-application__actions">
                                    <button
                                      type="button"
                                      className="empresa-cta empresa-cta--green"
                                      disabled={updatingCandidaturaId === inscrito.id || inscrito.estado === 'Aceptada'}
                                      onClick={() => handleApplicationStatusChange(inscrito.id, 'Aceptada')}
                                    >
                                      Aceptar
                                    </button>
                                    <button
                                      type="button"
                                      className="empresa-cta empresa-cta--red"
                                      disabled={updatingCandidaturaId === inscrito.id || inscrito.estado === 'Rechazada'}
                                      onClick={() => handleApplicationStatusChange(inscrito.id, 'Rechazada')}
                                    >
                                      Rechazar
                                    </button>
                                    <button
                                      type="button"
                                      className="empresa-cta empresa-cta--blue"
                                      onClick={() => toggleCandidateDetails(inscrito.id)}
                                    >
                                      {expandedCandidateDetailsId === inscrito.id ? 'Ocultar detalles' : 'Detalles'}
                                    </button>
                                  </div>

                                  {expandedCandidateDetailsId === inscrito.id && (
                                    <div className="empresa-candidate-details">
                                      <p><strong>DNI:</strong> {inscrito.detalles?.dni || '-'}</p>
                                      <p><strong>Curso:</strong> {inscrito.detalles?.curso || '-'}</p>
                                      <p><strong>Ciclo:</strong> {inscrito.detalles?.ciclo || '-'}</p>
                                      <p><strong>Municipio:</strong> {inscrito.detalles?.municipio || '-'}</p>
                                      <p><strong>Disponibilidad:</strong> {inscrito.detalles?.disponibilidad || '-'}</p>
                                      <p><strong>CV:</strong> {inscrito.detalles?.cv_url || '-'}</p>
                                    </div>
                                  )}
                                </article>
                              ))}
                            </div>
                          ))}
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {editingVacancyId && (
                <div
                  className="empresa-modal-backdrop"
                  role="presentation"
                  onClick={handleCloseEditVacancyModal}
                >
                  <section
                    className="empresa-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="empresa-modal-edit-title"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <header className="empresa-modal__header">
                      <h2 id="empresa-modal-edit-title">Editar vacante</h2>
                      <button
                        type="button"
                        className="empresa-modal__close"
                        onClick={handleCloseEditVacancyModal}
                        aria-label="Cerrar"
                      >
                        x
                      </button>
                    </header>

                    <form className="empresa-vacancy-form" onSubmit={handleUpdateVacancy}>
                      <label>
                        Titulo
                        <input
                          name="titulo"
                          type="text"
                          value={editVacancyForm.titulo}
                          onChange={handleEditVacancyFormChange}
                          required
                        />
                      </label>

                      <label>
                        Ciclo
                        <select
                          name="id_ciclo"
                          value={editVacancyForm.id_ciclo}
                          onChange={handleEditVacancyFormChange}
                          required
                        >
                          <option value="">Selecciona un ciclo</option>
                          {ciclosEmpresa.map((ciclo) => (
                            <option key={ciclo.id} value={ciclo.id}>{ciclo.nombre}</option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Descripcion
                        <textarea
                          name="descripcion"
                          rows={4}
                          value={editVacancyForm.descripcion}
                          onChange={handleEditVacancyFormChange}
                          required
                        />
                      </label>

                      <div className="empresa-vacancy-form__row">
                        <label>
                          Modalidad
                          <select
                            name="modalidad"
                            value={editVacancyForm.modalidad}
                            onChange={handleEditVacancyFormChange}
                          >
                            <option value="Presencial">Presencial</option>
                            <option value="Remoto">Remoto</option>
                            <option value="Híbrido">Híbrido</option>
                          </select>
                        </label>

                        <label>
                          Municipio
                          <input
                            name="municipio"
                            type="text"
                            value={editVacancyForm.municipio}
                            onChange={handleEditVacancyFormChange}
                            required
                          />
                        </label>

                        <label>
                          Numero de plazas
                          <input
                            name="num_plazas"
                            type="number"
                            min="1"
                            max="20"
                            value={editVacancyForm.num_plazas}
                            onChange={handleEditVacancyFormChange}
                            required
                          />
                        </label>
                      </div>

                      <div className="empresa-modal__actions">
                        <button
                          type="button"
                          className="empresa-cta empresa-cta--red"
                          onClick={handleCloseEditVacancyModal}
                          disabled={updatingVacancy}
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="empresa-cta empresa-cta--green"
                          disabled={updatingVacancy}
                        >
                          {updatingVacancy ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                      </div>
                    </form>
                  </section>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardPage
