function Paginador({ total, porPagina, paginaActual, onChange }) {
  const totalPaginas = Math.ceil(total / porPagina)

  if (totalPaginas <= 1) return null

  return (
    <div className="paginador">
      <button
        type="button"
        className="paginador__btn paginador__btn--prev"
        disabled={paginaActual === 1}
        onClick={() => onChange(paginaActual - 1)}
      >
        ← Anterior
      </button>
      <span className="paginador__info">
        Página {paginaActual} de {totalPaginas}
      </span>
      <button
        type="button"
        className="paginador__btn paginador__btn--next"
        disabled={paginaActual === totalPaginas}
        onClick={() => onChange(paginaActual + 1)}
      >
        Siguiente →
      </button>
    </div>
  )
}

export default Paginador
