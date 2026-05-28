<?php

namespace Database\Seeders;

use App\Models\Alumno;
use App\Models\EntradaDiario;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class EntradaDiarioSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = fake('es_ES');

        $titulos = [
            'Tareas del dia',
            'Aprendizaje tecnico',
            'Reunion con tutor',
            'Seguimiento de objetivos',
            'Resolucion de incidencias',
            'Documentacion de procesos',
            'Mejora continua',
            'Revision semanal',
        ];

        $alumnos = Alumno::orderBy('id_alumno')->get();

        foreach ($alumnos as $alumno) {
            // Keep seeding deterministic per run: replace previous diary entries for this alumno.
            EntradaDiario::where('id_alumno', $alumno->id_alumno)->delete();

            $totalEntradas = random_int(4, 10);
            $fechaBase = Carbon::now()->subDays(45);

            for ($i = 0; $i < $totalEntradas; $i++) {
                $fechaEntrada = (clone $fechaBase)->addDays($i * random_int(1, 3));

                EntradaDiario::create([
                    'id_alumno' => $alumno->id_alumno,
                    'titulo' => $titulos[array_rand($titulos)],
                    'contenido' => $faker->paragraphs(random_int(2, 4), true),
                    'fecha' => $fechaEntrada->toDateString(),
                    'horas' => random_int(4, 8),
                ]);
            }
        }
    }
}
