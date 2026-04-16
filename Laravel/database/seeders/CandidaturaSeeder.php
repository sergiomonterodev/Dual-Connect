<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Candidatura;
use App\Models\Alumno;
use App\Models\Vacante;
use Carbon\Carbon;

class CandidaturaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $alumnos = Alumno::limit(10)->get();
        $vacantes = Vacante::limit(10)->get();
        $estados = ['Pendiente', 'Aceptada', 'Rechazada', 'En entrevista'];

        for ($i = 0; $i < 10; $i++) {
            Candidatura::create([
                'id_alumno' => $alumnos[$i]->id_alumno,
                'id_vacante' => $vacantes[$i]->id_vacante,
                'fecha_solicitud' => Carbon::now()->subDays(rand(1, 60)),
                'estado' => $estados[array_rand($estados)]
            ]);
        }
    }
}
