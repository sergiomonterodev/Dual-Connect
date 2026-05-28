<?php

namespace Database\Seeders;

use App\Models\Alumno;
use App\Models\Centro;
use App\Models\Ciclo;
use App\Models\Usuario;
use Illuminate\Database\Seeder;

class AlumnoSeeder extends Seeder
{
    private const TOTAL_CENTROS = 10;
    private const CURSOS_INFORMATICA = [
        '1º DAW',
        '2º DAW',
        '1º DAM',
        '2º DAM',
        '1º ASIR',
        '2º ASIR',
        '1º SMR',
        '2º SMR',
    ];

    private const PERFILES = [
        ['sexo' => 'Hombre', 'foto' => 'Hombre01.png', 'municipio' => 'Madrid'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre02.png', 'municipio' => 'Barcelona'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre03.png', 'municipio' => 'Valencia'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre04.png', 'municipio' => 'Sevilla'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre05.png', 'municipio' => 'Bilbao'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre06.png', 'municipio' => 'Malaga'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre07.png', 'municipio' => 'Murcia'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre08.png', 'municipio' => 'Palma'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre09.png', 'municipio' => 'Las Palmas'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre10.png', 'municipio' => 'Alicante'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer01.png', 'municipio' => 'Granada'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer02.png', 'municipio' => 'Cordoba'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer03.png', 'municipio' => 'Valladolid'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer04.png', 'municipio' => 'Zaragoza'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer05.png', 'municipio' => 'Vigo'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer06.png', 'municipio' => 'Gijon'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer07.png', 'municipio' => 'Santander'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer08.png', 'municipio' => 'A Coruna'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer09.png', 'municipio' => 'Cadiz'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer10.png', 'municipio' => 'Salamanca'],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $usuariosAlumno = Usuario::where('rol', 'alumno')->orderBy('id_usuario')->get();
        $centros = Centro::orderBy('id_centro')->limit(self::TOTAL_CENTROS)->get();

        if ($centros->isEmpty()) {
            throw new \RuntimeException('No hay centros disponibles para asociar alumnos.');
        }

        $ciclos = Ciclo::where('familia_profesional', 'Informática')->orderBy('id_ciclo')->get();

        if ($ciclos->isEmpty()) {
            throw new \RuntimeException('No hay ciclos de informática disponibles para asociar alumnos.');
        }

        $disponibilidades = ['Jornada Completa', 'Media Jornada Mañana', 'Media Jornada Tarde', 'Flexible'];
        $centrosCount = $centros->count();
        $ciclosCount = $ciclos->count();
        $perfilesCount = count(self::PERFILES);
        $cursosCount = count(self::CURSOS_INFORMATICA);

        foreach ($usuariosAlumno as $index => $usuario) {
            $perfil = self::PERFILES[$index % $perfilesCount];
            $centroIndex = $index % $centrosCount;
            $rotacionCentro = intdiv($index, $centrosCount);
            $cicloIndex = ($centroIndex + $rotacionCentro) % $ciclosCount;

            Alumno::updateOrCreate([
                'id_usuario' => $usuario->id_usuario,
            ], [
                'id_usuario' => $usuario->id_usuario,
                'id_centro' => $centros[$centroIndex]->id_centro,
                'id_ciclo' => $ciclos[$cicloIndex]->id_ciclo,
                'dni' => str_pad((string) (($index % 99999999) + 1), 8, '0', STR_PAD_LEFT) . chr(65 + ($index % 26)),
                'sexo' => $perfil['sexo'],
                'curso' => self::CURSOS_INFORMATICA[($index + $rotacionCentro) % $cursosCount],
                'disponibilidad' => $disponibilidades[$index % count($disponibilidades)],
                'municipio' => $centros[$centroIndex]->municipio ?? $perfil['municipio'],
                'foto_url' => asset('storage/imagenes/' . $perfil['foto']),
                'cv_url' => 'storage/cv/alumno' . ($index + 1) . '.pdf'
            ]);
        }
    }
}
