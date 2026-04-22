<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Alumno;
use App\Models\Usuario;
use App\Models\Centro;
use App\Models\Ciclo;

class AlumnoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $usuariosAlumno = Usuario::where('rol', 'alumno')->limit(10)->get();
        $centros = Centro::limit(10)->get();
        $ciclos = Ciclo::limit(10)->get();
        $municipios = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Murcia', 'Palma', 'Las Palmas', 'Alicante'];
        $disponibilidades = ['Jornada Completa', 'Media Jornada Mañana', 'Media Jornada Tarde', 'Flexible'];

        foreach ($usuariosAlumno as $index => $usuario) {
            Alumno::create([
                'id_usuario' => $usuario->id_usuario,
                'id_centro' => $centros[$index % 10]->id_centro,
                'id_ciclo' => $ciclos[$index % 10]->id_ciclo,
                'dni' => str_pad((string) ($index + 1), 8, '0', STR_PAD_LEFT) . chr(65 + ($index % 26)),
                'curso' => (rand(1, 2) === 1) ? '1º DAW' : '2º DAW',
                'disponibilidad' => $disponibilidades[array_rand($disponibilidades)],
                'municipio' => $municipios[$index],
                'cv_url' => 'storage/cv/alumno' . ($index + 1) . '.pdf'
            ]);
        }
    }
}
