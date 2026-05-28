<?php

namespace Database\Seeders;

use App\Models\Alumno;
use App\Models\Candidatura;
use App\Models\Empresa;
use App\Models\Vacante;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class EstadisticasEmpresaSeeder extends Seeder
{
    private const ESTADOS_POR_DEFECTO = ['Pendiente', 'Aceptada', 'Rechazada'];

    private const OBJETIVOS_VACANTES = [
        'abiertas' => [4, 6, 3, 7, 5, 8, 4, 6],
        'cerradas' => [9, 7, 11, 6, 10, 8, 12, 7],
    ];

    public function run(): void
    {
        $empresas = Empresa::orderBy('id_empresa')->get();
        $alumnos = Alumno::orderBy('id_alumno')->get();

        if ($empresas->isEmpty() || $alumnos->isEmpty()) {
            return;
        }

        foreach ($empresas as $empresaIndex => $empresa) {
            $vacantesEmpresa = Vacante::where('id_empresa', $empresa->id_empresa)
                ->orderBy('fecha_publicacion')
                ->orderBy('id_vacante')
                ->get();

            foreach ($vacantesEmpresa as $vacanteIndex => $vacante) {
                $esCerrada = strtolower((string) $vacante->estado) === 'cerrada';
                $objetivoBase = $esCerrada
                    ? self::OBJETIVOS_VACANTES['cerradas'][$vacanteIndex % count(self::OBJETIVOS_VACANTES['cerradas'])]
                    : self::OBJETIVOS_VACANTES['abiertas'][$vacanteIndex % count(self::OBJETIVOS_VACANTES['abiertas'])];

                $objetivo = min($objetivoBase, $alumnos->count());
                $desplazamiento = ($empresaIndex * 3) + ($vacanteIndex * 2);

                for ($slot = 0; $slot < $objetivo; $slot++) {
                    $alumno = $alumnos[($desplazamiento + $slot) % $alumnos->count()];
                    $estado = $esCerrada
                        ? self::ESTADOS_POR_DEFECTO[($slot + 1) % count(self::ESTADOS_POR_DEFECTO)]
                        : self::ESTADOS_POR_DEFECTO[$slot % count(self::ESTADOS_POR_DEFECTO)];

                    $fechaSolicitud = $esCerrada
                        ? Carbon::now()->subDays(18 + ($empresaIndex * 4) + $slot)->toDateString()
                        : Carbon::now()->subDays(1 + ($empresaIndex * 2) + $slot)->toDateString();

                    Candidatura::updateOrCreate(
                        [
                            'id_alumno' => $alumno->id_alumno,
                            'id_vacante' => $vacante->id_vacante,
                        ],
                        [
                            'fecha_solicitud' => $fechaSolicitud,
                            'estado' => $estado,
                        ]
                    );
                }
            }
        }
    }
}