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
        $alumnos = Alumno::orderBy('id_alumno')->get();
        $vacantes = Vacante::orderBy('id_vacante')->get();

        if ($alumnos->isEmpty() || $vacantes->isEmpty()) {
            return;
        }

        $estados = ['Pendiente', 'Aceptada', 'Rechazada'];
        $candidaturasPorVacante = min(3, $alumnos->count());

        foreach ($vacantes as $vacanteIndex => $vacante) {
            for ($slot = 0; $slot < $candidaturasPorVacante; $slot++) {
                $alumno = $alumnos[($vacanteIndex + $slot) % $alumnos->count()];

                Candidatura::updateOrCreate(
                    [
                        'id_alumno' => $alumno->id_alumno,
                        'id_vacante' => $vacante->id_vacante,
                    ],
                    [
                        'fecha_solicitud' => Carbon::now()->subDays(($vacanteIndex * 3) + $slot + 1)->toDateString(),
                        'estado' => $estados[$slot % count($estados)],
                    ]
                );
            }
        }
    }
}
