<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Centro;
use App\Models\Empresa;
use App\Models\Convenio;

class ConvenioSeeder extends Seeder
{
    public function run(): void
    {
        $centros = Centro::limit(3)->get();
        $empresas = Empresa::limit(6)->get();

        if ($centros->isEmpty() || $empresas->isEmpty()) {
            return;
        }

        $convenios = [
            ['centro' => 0, 'empresa' => 0, 'fecha' => '2024-09-01', 'estado' => 'Activo'],
            ['centro' => 0, 'empresa' => 1, 'fecha' => '2024-09-15', 'estado' => 'Activo'],
            ['centro' => 0, 'empresa' => 2, 'fecha' => '2023-09-01', 'estado' => 'Inactivo'],
            ['centro' => 1, 'empresa' => 3, 'fecha' => '2024-10-01', 'estado' => 'Activo'],
            ['centro' => 1, 'empresa' => 4, 'fecha' => '2024-10-15', 'estado' => 'Activo'],
            ['centro' => 2, 'empresa' => 5, 'fecha' => '2025-01-10', 'estado' => 'Activo'],
        ];

        foreach ($convenios as $dato) {
            $centro = $centros->get($dato['centro']);
            $empresa = $empresas->get($dato['empresa']);

            if (!$centro || !$empresa) {
                continue;
            }

            Convenio::firstOrCreate(
                ['id_centro' => $centro->id_centro, 'id_empresa' => $empresa->id_empresa],
                ['fecha_inicio' => $dato['fecha'], 'estado' => $dato['estado']]
            );
        }
    }
}
