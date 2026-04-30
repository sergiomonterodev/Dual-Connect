import EmpresaVacancyForm from './EmpresaVacancyForm'

function EmpresaCrearVacanteSection({
  formData,
  ciclosEmpresa,
  onChange,
  onSubmit,
  creatingVacancy,
}) {
  return (
    <section className="empresa-panel empresa-panel--compact">
      <div className="empresa-panel__header">
        <h2>Crear Vacante</h2>
      </div>

      <EmpresaVacancyForm
        formData={formData}
        ciclosEmpresa={ciclosEmpresa}
        onChange={onChange}
        onSubmit={onSubmit}
        submitLabel={creatingVacancy ? 'Creando vacante...' : 'Crear vacante'}
        disabled={creatingVacancy}
      />
    </section>
  )
}

export default EmpresaCrearVacanteSection