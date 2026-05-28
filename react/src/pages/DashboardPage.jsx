import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { clearSession, getUser } from '../services/auth'
import AlumnoDashboard from '../components/dashboard/alumno/AlumnoDashboard'
import CentroDashboard from '../components/dashboard/centro/CentroDashboard'
import EmpresaDashboard from '../components/dashboard/empresa/EmpresaDashboard'
import AdminDashboard from '../components/dashboard/admin/AdminDashboard'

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

function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getUser())
  const [vacantes, setVacantes] = useState([])
  const [ciclosEmpresa, setCiclosEmpresa] = useState([])
  const [candidatos, setCandidatos] = useState([])
  const [candidaturas, setCandidaturas] = useState([])
  const [empresaPerfil, setEmpresaPerfil] = useState(null)
  const [alumnoPerfil, setAlumnoPerfil] = useState(null)
  const [alumnoVacantes, setAlumnoVacantes] = useState([])
  const [alumnoVacantesGuardadas, setAlumnoVacantesGuardadas] = useState([])
  const [alumnoEntradas, setAlumnoEntradas] = useState([])
  const [centroPerfil, setCentroPerfil] = useState(null)
  const [centroResumen, setCentroResumen] = useState(null)
  const [centroAlumnos, setCentroAlumnos] = useState([])
  const [centroConvenios, setCentroConvenios] = useState([])
  const [centroSeguimiento, setCentroSeguimiento] = useState([])
  const [centroEmpresasDisponibles, setCentroEmpresasDisponibles] = useState([])
  const [empresaPlanInfo, setEmpresaPlanInfo] = useState(null)
  const [centroPlanInfo, setCentroPlanInfo] = useState(null)
  const [ciclosAdmin, setCiclosAdmin] = useState([])
  const [notificacionesNoLeidas, setNotificacionesNoLeidas] = useState(0)
  const [applyingVacancyId, setApplyingVacancyId] = useState(null)
  const [isApplyConfirmOpen, setIsApplyConfirmOpen] = useState(false)
  const [pendingApplyVacancyId, setPendingApplyVacancyId] = useState(null)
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

          setEmpresaPerfil(dashRes.data.perfil)
          setEmpresaPlanInfo({ plan: dashRes.data.plan, limites: dashRes.data.limites, uso: dashRes.data.uso })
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

          const diarioRes = await api.get('/alumno/diario')
          if (!active) return

          const guardadasRes = await api.get('/alumno/vacantes/guardadas')
          if (!active) return

          setAlumnoPerfil(alumnoRes.data.perfil)
          setNotificacionesNoLeidas(alumnoRes.data.notificaciones_no_leidas || 0)
          setCandidaturas(alumnoRes.data.mis_candidaturas)
          setAlumnoVacantes(alumnoRes.data.vacantes_sugeridas)
          setAlumnoEntradas(diarioRes.data.entradas)
          setAlumnoVacantesGuardadas(guardadasRes.data.vacantes)
          setVacantes([])
          setCandidatos([])
          setCentroPerfil(null)
          setCentroResumen(null)
          setCentroAlumnos([])
        } else if (currentUser?.rol === 'centro') {
          const centroRes = await api.get('/centro/dashboard')
          if (!active) {
            return
          }

          const conveniosRes = await api.get('/centro/convenios')
          if (!active) return

          const seguimientoRes = await api.get('/centro/seguimiento')
          if (!active) return

          setCentroPerfil(centroRes.data.perfil)
          setCentroPlanInfo({ plan: centroRes.data.plan, limites: centroRes.data.limites, uso: centroRes.data.uso })
          setCentroResumen(centroRes.data.resumen)
          setCentroAlumnos(centroRes.data.alumnos_recientes)
          setCentroConvenios(conveniosRes.data.convenios)
          setCentroSeguimiento(seguimientoRes.data.alumnos)
          setVacantes([])
          setCandidatos([])
          setCandidaturas([])
          setAlumnoPerfil(null)
          setAlumnoVacantes([])
        } else if (currentUser?.rol === 'admin') {
          const adminRes = await api.get('/admin/ciclos')
          if (!active) return
          setCiclosAdmin(adminRes.data.ciclos)
        } else {
          setVacantes([])
          setCandidatos([])
          setCandidaturas([])
          setAlumnoPerfil(null)
          setAlumnoVacantes([])
          setCentroPerfil(null)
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

  const handleLoadEmpresasDisponibles = async () => {
    try {
      const res = await api.get('/centro/empresas')
      setCentroEmpresasDisponibles(res.data.empresas)
    } catch {
      // silencioso
    }
  }

  const handleCreateConvenio = async (formData) => {
    try {
      setError('')
      const response = await api.post('/centro/convenios', formData)
      setCentroConvenios((current) => [response.data.convenio, ...current])
      setCentroEmpresasDisponibles((current) => current.filter((e) => e.id !== formData.id_empresa))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo crear el convenio.')
    }
  }

  const handleDeleteConvenio = async (id) => {
    try {
      setError('')
      await api.delete(`/centro/convenios/${id}`)
      const eliminado = centroConvenios.find((c) => c.id === id)
      setCentroConvenios((current) => current.filter((c) => c.id !== id))
      if (eliminado) {
        setCentroEmpresasDisponibles((current) => [
          ...current,
          { id: eliminado.empresa_id, nombre: eliminado.empresa, sector: eliminado.sector, municipio: eliminado.municipio },
        ])
      }
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo eliminar el convenio.')
    }
  }

  const handleGetCentroAlumnoDiario = async (alumnoId) => {
    const response = await api.get(`/centro/alumnos/${alumnoId}/diario`)
    return response.data
  }

  const handleUpdateCentroPerfil = async (formData) => {
    try {
      setError('')
      const response = await api.patch('/centro/perfil', formData)
      setCentroPerfil(response.data.perfil)
      setCentroResumen((current) => ({
        ...(current || {}),
        nombre: response.data.perfil?.nombre,
        codigo: response.data.perfil?.codigo_centro,
        municipio: response.data.perfil?.municipio,
      }))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar el perfil del centro.')
    }
  }

  const handleUpdateEmpresaPerfil = async (formData) => {
    try {
      setError('')
      const response = await api.patch('/empresa/perfil', formData)
      setEmpresaPerfil(response.data.perfil)
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar el perfil.')
    }
  }

  const handleCreateCiclo = async (formData) => {
    try {
      setError('')
      const response = await api.post('/admin/ciclos', formData)
      setCiclosAdmin((current) => [...current, response.data.ciclo].sort((a, b) => a.nombre.localeCompare(b.nombre)))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo crear el ciclo.')
    }
  }

  const handleUpdateCiclo = async (id, formData) => {
    try {
      setError('')
      const response = await api.patch(`/admin/ciclos/${id}`, formData)
      setCiclosAdmin((current) => current.map((c) => c.id_ciclo === id ? response.data.ciclo : c))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar el ciclo.')
    }
  }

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

  const handleMarcarLeidas = async () => {
    try {
      await api.patch('/alumno/notificaciones/leer')
      setNotificacionesNoLeidas(0)
    } catch {}
  }

  const handleUpdatePerfil = async (formData) => {
    try {
      setError('')
      const response = await api.patch('/alumno/perfil', formData)
      setAlumnoPerfil(response.data.perfil)
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar el perfil.')
    }
  }

  const handleUploadCv = async (file) => {
    try {
      setError('')
      const form = new FormData()
      form.append('cv', file)
      const response = await api.post('/alumno/perfil/cv', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setAlumnoPerfil((current) => ({
        ...current,
        cv_url: response.data.cv_url,
        cv_file_name: response.data.cv_file_name || file.name,
      }))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo subir el CV.')
    }
  }

  const handleRemoveCv = async () => {
    try {
      setError('')
      await api.delete('/alumno/perfil/cv')
      setAlumnoPerfil((current) => ({ ...current, cv_url: null, cv_file_name: null }))
      return true
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo eliminar el CV.')
      return false
    }
  }

  const handleAlumnoFotoUpdated = (fotoUrl) => {
    setAlumnoPerfil((current) => ({
      ...(current || {}),
      foto_url: fotoUrl,
    }))
  }

  const handleCrearEntrada = async (formData) => {
    try {
      setError('')
      const response = await api.post('/alumno/diario', formData)
      setAlumnoEntradas((current) => [response.data.entrada, ...current])
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo crear la entrada.')
    }
  }

  const handleUpdateEntrada = async (id, formData) => {
    try {
      setError('')
      const response = await api.patch(`/alumno/diario/${id}`, formData)
      setAlumnoEntradas((current) => current.map((e) => e.id === id ? response.data.entrada : e))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo actualizar la entrada.')
    }
  }

  const handleDeleteEntrada = async (id) => {
    try {
      setError('')
      await api.delete(`/alumno/diario/${id}`)
      setAlumnoEntradas((current) => current.filter((e) => e.id !== id))
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'No se pudo eliminar la entrada.')
    }
  }

  const handleToggleGuardar = async (vacanteId) => {
    try {
      const res = await api.post(`/alumno/vacantes/${vacanteId}/guardar`)
      const guardada = res.data.guardada

      setAlumnoVacantes((current) => current.map((v) =>
        v.id === vacanteId ? { ...v, guardada } : v
      ))

      setCandidaturas((current) => current.map((c) =>
        c.vacante_id === vacanteId ? { ...c, guardada } : c
      ))

      if (!guardada) {
        setAlumnoVacantesGuardadas((current) => current.filter((v) => v.id !== vacanteId))
      } else {
        const vacante = alumnoVacantes.find((v) => v.id === vacanteId)
        setAlumnoVacantesGuardadas((current) => vacante ? [vacante, ...current] : current)
      }
    } catch {}
  }

  const handleApplyToVacancy = (vacanteId) => {
    if (applyingVacancyId !== null) {
      return
    }

    setPendingApplyVacancyId(vacanteId)
    setIsApplyConfirmOpen(true)
  }

  const handleConfirmApplyToVacancy = async () => {
    if (!pendingApplyVacancyId) {
      return
    }

    try {
      setApplyingVacancyId(pendingApplyVacancyId)
      setError('')
      const response = await api.post(`/alumno/vacantes/${pendingApplyVacancyId}/candidaturas`)
      const nuevaCandidatura = response.data.candidatura

      setCandidaturas((current) => [nuevaCandidatura, ...current])
      setAlumnoVacantes((current) => current.map((vacante) => {
        if (vacante.id !== pendingApplyVacancyId) {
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
      setIsApplyConfirmOpen(false)
      setPendingApplyVacancyId(null)
      setApplyingVacancyId(null)
    }
  }

  const handleCloseApplyConfirmModal = () => {
    setIsApplyConfirmOpen(false)
    setPendingApplyVacancyId(null)
  }

  const userRole = user?.rol || 'usuario'
  const userName = userRole === 'centro'
    ? (centroPerfil?.nombre || user?.nombre || 'Centro')
    : (user?.nombre || 'Empresa')
  const greeting = buildGreeting()

  if (userRole === 'admin') {
    return (
      <AdminDashboard
        userName={userName}
        greeting={greeting}
        loading={loading}
        error={error}
        ciclos={ciclosAdmin}
        onCreateCiclo={handleCreateCiclo}
        onUpdateCiclo={handleUpdateCiclo}
        onLogout={handleLogout}
      />
    )
  }

  if (userRole === 'centro') {
    return (
      <CentroDashboard
        userName={userName}
        greeting={greeting}
        loading={loading}
        error={error}
        resumen={centroResumen}
        perfil={centroPerfil}
        alumnos={centroAlumnos}
        convenios={centroConvenios}
        seguimiento={centroSeguimiento}
        empresasDisponibles={centroEmpresasDisponibles}
        planInfo={centroPlanInfo}
        onLoadEmpresasDisponibles={handleLoadEmpresasDisponibles}
        onCreateConvenio={handleCreateConvenio}
        onDeleteConvenio={handleDeleteConvenio}
        onGetAlumnoDiario={handleGetCentroAlumnoDiario}
        onUpdatePerfil={handleUpdateCentroPerfil}
        onLogout={handleLogout}
      />
    )
  }

  if (userRole === 'alumno') {
    return (
      <>
        <AlumnoDashboard
          userName={userName}
          greeting={greeting}
          loading={loading}
          error={error}
          perfil={alumnoPerfil}
          candidaturas={candidaturas}
          vacantes={alumnoVacantes}
          vacantesGuardadas={alumnoVacantesGuardadas}
          entradas={alumnoEntradas}
          notificacionesNoLeidas={notificacionesNoLeidas}
          onLogout={handleLogout}
          onApplyToVacancy={handleApplyToVacancy}
          applyingVacancyId={applyingVacancyId}
          onToggleGuardar={handleToggleGuardar}
          onUpdatePerfil={handleUpdatePerfil}
          onFotoUpdated={handleAlumnoFotoUpdated}
          onUploadCv={handleUploadCv}
          onRemoveCv={handleRemoveCv}
          onCrearEntrada={handleCrearEntrada}
          onUpdateEntrada={handleUpdateEntrada}
          onDeleteEntrada={handleDeleteEntrada}
          onMarcarLeidas={handleMarcarLeidas}
        />

        {isApplyConfirmOpen && (
          <div className="empresa-modal-backdrop" onMouseDown={handleCloseApplyConfirmModal}>
            <div className="empresa-modal" onMouseDown={(event) => event.stopPropagation()}>
              <div className="empresa-modal__header">
                <h2>Confirmar inscripción</h2>
                <button
                  type="button"
                  className="empresa-modal__close alumno-profile-modal__close"
                  onClick={handleCloseApplyConfirmModal}
                  aria-label="Cerrar"
                >
                  &times;
                </button>
              </div>

              <p>Estás a punto de enviar tu candidatura a esta vacante.</p>
              <p className="text-muted mb-0">Después podrás seguir su estado desde Mis Candidaturas.</p>

              <div className="empresa-modal__actions mt-3">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleCloseApplyConfirmModal}
                  disabled={Boolean(applyingVacancyId)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirmApplyToVacancy}
                  disabled={Boolean(applyingVacancyId)}
                >
                  {applyingVacancyId ? 'Enviando...' : 'Confirmar inscripción'}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  if (userRole === 'empresa') {
    return (
      <EmpresaDashboard
        userName={userName}
        greeting={greeting}
        loading={loading}
        error={error}
        perfil={empresaPerfil}
        vacantes={vacantes}
        candidatos={candidatos}
        candidaturas={candidaturas}
        ciclosEmpresa={ciclosEmpresa}
        planInfo={empresaPlanInfo}
        onUpdatePerfil={handleUpdateEmpresaPerfil}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <div className="dashboard-page">
      <main className="login-main">
        <section className="login-panel" aria-label="Panel de usuario">
          <h1>Hola, {userName}</h1>
          <p>{greeting}</p>
          <p>Has iniciado sesión como {userRole}.</p>
          {error && <p className="alert alert-danger py-2 mb-2">{error}</p>}
          <button type="button" className="btn btn-primary w-100 mt-2" onClick={handleLogout}>Cerrar sesión</button>
        </section>
      </main>
    </div>
  )
}

export default DashboardPage
