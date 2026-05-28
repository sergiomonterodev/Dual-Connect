import { useNavigate } from 'react-router-dom'
import EmpresaVacancyForm from './EmpresaVacancyForm'

function EmpresaCrearVacanteSection({
  formData,
  ciclosEmpresa,
  onChange,
  onSubmit,
  creatingVacancy,
  planInfo,
}) {
  const navigate = useNavigate()
  const limite = planInfo?.limites?.vacantes_activas ?? null
  const uso = planInfo?.uso?.vacantes_activas ?? 0
  const limitAlcanzado = limite !== null && uso >= limite

  return (
    <section className="empresa-panel empresa-panel--compact">
      <div className="empresa-panel__header">
        <h2>Crear Vacante</h2>
        {limite !== null && (
          <span className="text-muted small">{uso} / {limite} vacantes activas</span>
        )}
      </div>

      {limitAlcanzado ? (
        <div className="alert alert-warning d-flex align-items-center gap-3 mb-0">
          <span>Has alcanzado el límite de <strong>{limite} vacantes activas</strong> de tu plan.</span>
          <button
            type="button"
            className="btn btn-primary btn-sm ms-auto"
            onClick={() => navigate('/planes?scope=empresa')}
          >
            Actualiza tu plan
          </button>
        </div>
      ) : (
        <EmpresaVacancyForm
          formData={formData}
          ciclosEmpresa={ciclosEmpresa}
          onChange={onChange}
          onSubmit={onSubmit}
          submitLabel={creatingVacancy ? 'Creando vacante...' : 'Crear vacante'}
          disabled={creatingVacancy}
        />
      )}
    </section>
  )
}

export default EmpresaCrearVacanteSection
