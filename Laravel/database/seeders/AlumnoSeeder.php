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

    private const PERFILES = [
        ['sexo' => 'Hombre', 'foto' => 'Hombre01.png', 'curso' => '1º DAW', 'municipio' => 'Madrid'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre02.png', 'curso' => '2º DAW', 'municipio' => 'Barcelona'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre03.png', 'curso' => '1º DAM', 'municipio' => 'Valencia'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre04.png', 'curso' => '2º DAM', 'municipio' => 'Sevilla'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre05.png', 'curso' => '1º ASIR', 'municipio' => 'Bilbao'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre06.png', 'curso' => '2º ASIR', 'municipio' => 'Malaga'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre07.png', 'curso' => '1º SMR', 'municipio' => 'Murcia'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre08.png', 'curso' => '2º SMR', 'municipio' => 'Palma'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre09.png', 'curso' => '1º DAW', 'municipio' => 'Las Palmas'],
        ['sexo' => 'Hombre', 'foto' => 'Hombre10.png', 'curso' => '2º DAM', 'municipio' => 'Alicante'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer01.png', 'curso' => '1º DAW', 'municipio' => 'Granada'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer02.png', 'curso' => '2º DAW', 'municipio' => 'Cordoba'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer03.png', 'curso' => '1º DAM', 'municipio' => 'Valladolid'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer04.png', 'curso' => '2º DAM', 'municipio' => 'Zaragoza'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer05.png', 'curso' => '1º ASIR', 'municipio' => 'Vigo'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer06.png', 'curso' => '2º ASIR', 'municipio' => 'Gijon'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer07.png', 'curso' => '1º SMR', 'municipio' => 'Santander'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer08.png', 'curso' => '2º SMR', 'municipio' => 'A Coruna'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer09.png', 'curso' => '1º DAW', 'municipio' => 'Cadiz'],
        ['sexo' => 'Mujer', 'foto' => 'Mujer10.png', 'curso' => '2º DAM', 'municipio' => 'Salamanca'],
    ];

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $usuariosAlumno = Usuario::where('rol', 'alumno')->orderBy('id_usuario')->limit(20)->get();
        $centros = Centro::orderBy('id_centro')->limit(self::TOTAL_CENTROS)->get();

        if ($centros->isEmpty()) {
            throw new \RuntimeException('No hay centros disponibles para asociar alumnos.');
        }

        $ciclos = Ciclo::limit(10)->get();
        $disponibilidades = ['Jornada Completa', 'Media Jornada Mañana', 'Media Jornada Tarde', 'Flexible'];

        foreach ($usuariosAlumno as $index => $usuario) {
            $perfil = self::PERFILES[$index];

            Alumno::create([
                'id_usuario' => $usuario->id_usuario,
                'id_centro' => $centros[$index % $centros->count()]->id_centro,
                'id_ciclo' => $ciclos[$index % 10]->id_ciclo,
                'dni' => str_pad((string) ($index + 1), 8, '0', STR_PAD_LEFT) . chr(65 + ($index % 26)),
                'sexo' => $perfil['sexo'],
                'curso' => $perfil['curso'],
                'disponibilidad' => $disponibilidades[array_rand($disponibilidades)],
                'municipio' => $perfil['municipio'],
                'foto_url' => asset('storage/imagenes/' . $perfil['foto']),
                'cv_url' => 'storage/cv/alumno' . ($index + 1) . '.pdf'
            ]);
        }
    }
}
