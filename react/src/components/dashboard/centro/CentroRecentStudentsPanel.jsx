function CentroRecentStudentsPanel({ loading, alumnos }) {
  return (
    <section className="role-panel">
      <div className="role-panel__header">
        <h2>Alumnos Recientes</h2>
      </div>

      {loading ? (
        <p className="empresa-empty-state">Cargando alumnos...</p>
      ) : alumnos.length === 0 ? (
        <p className="empresa-empty-state">No hay alumnos registrados en este centro.</p>
      ) : (
        <div className="role-table-wrap">
          <table className="role-table">
            <thead>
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