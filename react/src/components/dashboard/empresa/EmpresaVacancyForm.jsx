function EmpresaVacancyForm({
  formData,
  ciclosEmpresa,
  onChange,
  onSubmit,
  submitLabel,
  disabled,
}) {
  return (
    <form className="empresa-vacancy-form" onSubmit={onSubmit}>
      <label>
        Titulo
        <input
          name="titulo"
          type="text"
          className="form-control form-control-sm"
          value={formData.titulo}
          onChange={onChange}
          required
        />
      </label>

      <label>
        Ciclo
        <select
          name="id_ciclo"
          className="form-select form-select-sm"
          value={formData.id_ciclo}
          onChange={onChange}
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
          className="form-control form-control-sm"
          style={{ resize: 'vertical' }}
          value={formData.descripcion}
          onChange={onChange}
          required
        />
      </label>

      <div className="empresa-vacancy-form__row">
        <label>
          Modalidad
          <select
            name="modalidad"
            className="form-select form-select-sm"
            value={formData.modalidad}
            onChange={onChange}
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
            className="form-control form-control-sm"
            value={formData.municipio}
            onChange={onChange}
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
            className="form-control form-control-sm"
            value={formData.num_plazas}
            onChange={onChange}
            required
          />
        </label>
      </div>

      <button
        type="submit"
        className="btn btn-success"
        disabled={disabled}
      >
        {submitLabel}
      </button>
    </form>
  )
}

export default EmpresaVacancyForm
