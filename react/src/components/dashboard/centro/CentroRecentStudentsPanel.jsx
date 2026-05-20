function CentroRecentStudentsPanel({ loading, alumnos }) {
  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Alumnos Recientes</h2>
      </div>

      {loading ? (
        <p className="text-muted fst-italic py-2">Cargando alumnos...</p>
      ) : alumnos.length === 0 ? (
        <p className="text-muted fst-italic py-2">No hay alumnos registrados en este centro.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Nombre</th>
                <th>Ciclo</th>
                <th>Curso</th>
                <th>Disponibilidad</th>
              </tr>
            </thead>
            <tbody>
              {alumnos.map((alumno) => (
                <tr key={alumno.id}>
                  <td>{alumno.nombre}</td>
                  <td>{alumno.ciclo}</td>
                  <td>{alumno.curso}</td>
                  <td>{alumno.disponibilidad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default CentroRecentStudentsPanel
